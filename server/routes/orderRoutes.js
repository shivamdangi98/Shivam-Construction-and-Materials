import express from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  trackOrder,
  resendDeliverySms
} from '../controllers/orderController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';
import { PERMISSIONS } from '../config/constants.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('customerDetails.name').trim().notEmpty().withMessage('Name is required'),
    body('customerDetails.phone').trim().isLength({ min: 10 }).withMessage('Valid phone is required'),
    body('customerDetails.address').trim().notEmpty().withMessage('Delivery address is required'),
    body('customerDetails.pinCode').trim().notEmpty().withMessage('PIN code is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required in the order'),
    validate
  ],
  createOrder
);

// Public Order Tracking by Phone or Order #
router.get('/track', trackOrder);

router.get('/', protect, requirePermission(PERMISSIONS.ORDERS_MANAGE), getOrders);
router.get('/my', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, requirePermission(PERMISSIONS.ORDERS_MANAGE), updateOrderStatus);
router.post('/:id/resend-sms', protect, requirePermission(PERMISSIONS.ORDERS_MANAGE), resendDeliverySms);

export default router;