import { MaterialEnquiry } from '../models/MaterialEnquiry.js';
import { BusinessSettings } from '../models/BusinessSettings.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { generateWhatsAppClickToChat } from '../utils/whatsAppHelper.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const createEnquiry = async (req, res, next) => {
  try {
    const {
      customerName,
      contactNumber,
      email,
      productId,
      material,
      brand,
      quantity,
      unit,
      requiredDate,
      deliveryLocation,
      notes
    } = req.body;

    // Fetch active business settings to get latest WhatsApp number
    const settings = await BusinessSettings.findOne();
    const whatsappNumber = settings ? settings.whatsappNumber : (process.env.BUSINESS_WHATSAPP_NUMBER || '919826012345');

    // Step 1: Save enquiry in MongoDB first
    const enquiry = await MaterialEnquiry.create({
      customerName,
      contactNumber,
      email,
      product: productId || null,
      material,
      brand: brand || '',
      quantity,
      unit,
      requiredDate: requiredDate ? new Date(requiredDate) : null,
      deliveryLocation,
      notes: notes || '',
      status: 'New',
      ipAddress: req.ip
    });

    // Step 2: Generate WhatsApp Click-to-Chat payload
    const { url, formattedMessage } = generateWhatsAppClickToChat(enquiry, whatsappNumber);

    enquiry.whatsappUrlGenerated = url;
    await enquiry.save();

    return sendSuccess(res, 'Enquiry saved successfully. WhatsApp Click-to-Chat ready.', {
      enquiryId: enquiry._id,
      refNumber: enquiry._id.toString().slice(-6).toUpperCase(),
      whatsAppUrl: url,
      messagePayload: formattedMessage,
      customerName: enquiry.customerName,
      status: enquiry.status
    }, 201);
  } catch (error) {
    next(error);
  }
};

export const getEnquiries = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { contactNumber: { $regex: search, $options: 'i' } },
        { material: { $regex: search, $options: 'i' } },
        { deliveryLocation: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await MaterialEnquiry.countDocuments(query);
    const enquiries = await MaterialEnquiry.find(query)
      .populate('product', 'name price unit images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return sendSuccess(res, 'Enquiries retrieved', enquiries, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    });
  } catch (error) {
    next(error);
  }
};

export const getEnquiryById = async (req, res, next) => {
  try {
    const enquiry = await MaterialEnquiry.findById(req.params.id).populate('product');
    if (!enquiry) {
      return sendError(res, 'Enquiry not found', 404);
    }
    return sendSuccess(res, 'Enquiry details', enquiry);
  } catch (error) {
    next(error);
  }
};

export const updateEnquiryStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const update = {};
    if (status) update.status = status;
    if (notes) update.notes = notes;

    const enquiry = await MaterialEnquiry.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });

    if (!enquiry) {
      return sendError(res, 'Enquiry not found', 404);
    }

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_ENQUIRY_STATUS',
      targetType: 'MaterialEnquiry',
      targetId: enquiry._id.toString(),
      metadata: { newStatus: status, customer: enquiry.customerName }
    });

    return sendSuccess(res, 'Enquiry status updated', enquiry);
  } catch (error) {
    next(error);
  }
};

export const getCustomerEnquiries = async (req, res, next) => {
  try {
    // Look up by customer's phone or email
    const phone = req.user.phone;
    const email = req.user.email;

    const enquiries = await MaterialEnquiry.find({
      $or: [{ contactNumber: phone }, { email: email }]
    }).sort({ createdAt: -1 });

    return sendSuccess(res, 'Your enquiries retrieved', enquiries);
  } catch (error) {
    next(error);
  }
};