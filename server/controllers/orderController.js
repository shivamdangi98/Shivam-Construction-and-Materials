import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { ROLES } from '../config/constants.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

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
      notes: notes || ''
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
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customerDetails.name': { $regex: search, $options: 'i' } },
        { 'customerDetails.phone': { $regex: search, $options: 'i' } }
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
    if (req.user.role === ROLES.CUSTOMER) {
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

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, notes } = req.body;
    const update = {};
    if (orderStatus) update.orderStatus = orderStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    if (notes) update.notes = notes;

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_ORDER_STATUS',
      targetType: 'Order',
      targetId: order._id.toString(),
      metadata: { orderNumber: order.orderNumber, status: orderStatus, paymentStatus }
    });

    return sendSuccess(res, 'Order updated successfully', order);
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