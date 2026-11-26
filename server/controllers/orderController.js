import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { ROLES } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { sendDeliveryConfirmationSMS } from '../services/smsService.js';

export const createOrder = async (req, res, next) => {
  try {
    const {
      customerDetails,
      items,
      deliveryAddress,
      preferredDeliveryDate,
      notes
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 'Order must contain at least one product item', 400);
    }

    // Backend price recalculation & stock verification
    const orderProducts = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return sendError(res, `Product ${item.name || item.productId} is not available`, 400);
      }

      if (product.stock < item.quantity) {
        return sendError(
          res,
          `Insufficient stock for '${product.name}'. Available: ${product.stock} ${product.unit}, requested: ${item.quantity}`,
          400
        );
      }

      if (item.quantity < product.minimumOrderQuantity) {
        return sendError(
          res,
          `Minimum order quantity for '${product.name}' is ${product.minimumOrderQuantity} ${product.unit}`,
          400
        );
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderProducts.push({
        product: product._id,
        name: product.name,
        priceSnapshot: product.price,
        unit: product.unit,
        quantity: item.quantity,
        total: itemTotal
      });
    }

    // Delivery calculation rule:
    // Free delivery in Indore on orders >= 10,000 INR, else standard nominal fee of 500 INR
    const deliveryCharges = subtotal >= 10000 ? 0 : 500;
    const totalAmount = subtotal + deliveryCharges;

    // Generate unique human-readable order number
    const orderNumber = `ORD-IND-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      orderNumber,
      customer: req.user ? req.user._id : null,
      customerDetails: {
        name: customerDetails.name,
        phone: customerDetails.phone,
        email: customerDetails.email || '',
        companyName: customerDetails.companyName || '',
        gstNumber: customerDetails.gstNumber || '',
        address: customerDetails.address,
        city: customerDetails.city || 'Indore',
        pinCode: customerDetails.pinCode
      },
      products: orderProducts,
      subtotal,
      deliveryCharges,
      totalAmount,
      paymentStatus: 'Cash on Delivery',
      orderStatus: 'Pending',
      deliveryAddress: deliveryAddress || customerDetails.address,
      preferredDeliveryDate: preferredDeliveryDate ? new Date(preferredDeliveryDate) : null,
      notes: notes || '',
      adminNotes: ''
    });

    // Update stock atomically
    for (const item of orderProducts) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    return sendSuccess(res, 'Order placed successfully', order, 201);
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customerDetails.name': { $regex: search, $options: 'i' } },
        { 'customerDetails.phone': { $regex: search, $options: 'i' } },
        { 'customerDetails.companyName': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return sendSuccess(res, 'Orders retrieved', orders, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('products.product', 'name images');
    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Role check: Customers can only see their own orders
    if (req.user && req.user.role === ROLES.CUSTOMER) {
      const isOwnerOfOrder = order.customer && order.customer.toString() === req.user._id.toString();
      const isPhoneMatch = order.customerDetails.phone === req.user.phone;
      if (!isOwnerOfOrder && !isPhoneMatch) {
        return sendError(res, 'Access denied: You cannot view this order', 403);
      }
    }

    return sendSuccess(res, 'Order details', order);
  } catch (error) {
    next(error);
  }
};

export const trackOrder = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query || !query.trim()) {
      return sendError(res, 'Please provide an Order Reference Number or 10-digit Phone Number', 400);
    }

    const cleanQuery = query.trim();
    const orders = await Order.find({
      $or: [
        { orderNumber: { $regex: cleanQuery, $options: 'i' } },
        { 'customerDetails.phone': cleanQuery }
      ]
    })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('orderNumber customerDetails.name customerDetails.phone deliveryAddress products subtotal deliveryCharges totalAmount orderStatus paymentStatus createdAt preferredDeliveryDate');

    return sendSuccess(res, 'Tracked orders retrieved successfully', orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, notes, adminNotes } = req.body;
    const update = {};
    if (orderStatus) {
      update.orderStatus = orderStatus;
      if (orderStatus === 'Customer Contacted') {
        update.contactedAt = new Date();
      }
    }
    if (paymentStatus) update.paymentStatus = paymentStatus;
    if (notes !== undefined) update.notes = notes;
    if (adminNotes !== undefined) update.adminNotes = adminNotes;

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Automatically trigger Delivery Confirmation SMS when marked Delivered
    if (orderStatus === 'Delivered') {
      const smsResult = await sendDeliveryConfirmationSMS(order);
      if (smsResult.success) {
        order.deliverySmsSent = true;
        order.deliverySmsSentAt = smsResult.sentAt;
        order.deliverySmsMessage = smsResult.message;
        await order.save();
      }
    }

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_ORDER_STATUS',
      targetType: 'Order',
      targetId: order._id.toString(),
      metadata: { 
        orderNumber: order.orderNumber, 
        status: orderStatus, 
        adminNotes, 
        deliverySmsSent: order.deliverySmsSent 
      }
    });

    return sendSuccess(res, 'Order updated successfully', order);
  } catch (error) {
    next(error);
  }
};

export const resendDeliverySms = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    const smsResult = await sendDeliveryConfirmationSMS(order);
    if (!smsResult.success) {
      return sendError(res, smsResult.error || 'Failed to dispatch delivery SMS', 500);
    }

    order.deliverySmsSent = true;
    order.deliverySmsSentAt = smsResult.sentAt;
    order.deliverySmsMessage = smsResult.message;
    await order.save();

    return sendSuccess(res, 'Delivery confirmation SMS resent successfully', {
      phone: smsResult.phone,
      message: smsResult.message,
      sentAt: smsResult.sentAt
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [
        { customer: req.user._id },
        { 'customerDetails.phone': req.user.phone }
      ]
    }).sort({ createdAt: -1 });

    return sendSuccess(res, 'Your orders retrieved', orders);
  } catch (error) {
    next(error);
  }
};