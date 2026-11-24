import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { MaterialEnquiry } from '../models/MaterialEnquiry.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const [
      totalProducts,
      lowStockProducts,
      totalCategories,
      totalCustomers,
      totalEnquiries,
      newEnquiries,
      totalOrders,
      pendingOrders,
      recentEnquiries,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, stock: { $lte: 20 } }),
      Category.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'customer' }),
      MaterialEnquiry.countDocuments(),
      MaterialEnquiry.countDocuments({ status: 'New' }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Pending' }),
      MaterialEnquiry.find().sort({ createdAt: -1 }).limit(5),
      Order.find().sort({ createdAt: -1 }).limit(5)
    ]);

    // Calculate revenue from non-cancelled orders
    const revenueAgg = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    return sendSuccess(res, 'Dashboard metrics overview', {
      metrics: {
        totalProducts,
        lowStockProducts,
        totalCategories,
        totalCustomers,
        totalEnquiries,
        newEnquiries,
        totalOrders,
        pendingOrders,
        totalRevenue
      },
      recentEnquiries,
      recentOrders
    });
  } catch (error) {
    next(error);
  }
};

export const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await AdminActivity.find().sort({ createdAt: -1 }).limit(50);
    return sendSuccess(res, 'Admin activity logs', logs);
  } catch (error) {
    next(error);
  }
};