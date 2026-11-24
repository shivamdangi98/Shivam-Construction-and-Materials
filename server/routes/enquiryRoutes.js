import express from 'express';
import { body } from 'express-validator';
import {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  getCustomerEnquiries
} from '../controllers/enquiryController.js';
import { protect } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';
import { PERMISSIONS } from '../config/constants.js';
import { publicEnquiryLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.post(
  '/',
  publicEnquiryLimiter,
  [
    body('customerName').trim().notEmpty().withMessage('Customer name is required'),
    body('contactNumber').trim().isLength({ min: 10 }).withMessage('Valid phone number is required'),
    body('material').trim().notEmpty().withMessage('Material name is required'),
    body('quantity').isFloat({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('unit').trim().notEmpty().withMessage('Unit is required'),
    body('deliveryLocation').trim().notEmpty().withMessage('Delivery address/location is required'),
    validate
  ],
  createEnquiry
);

router.get('/', protect, requirePermission(PERMISSIONS.ENQUIRIES_MANAGE), getEnquiries);
router.get('/my', protect, getCustomerEnquiries);
router.get('/:id', protect, requirePermission(PERMISSIONS.ENQUIRIES_MANAGE), getEnquiryById);
router.patch('/:id/status', protect, requirePermission(PERMISSIONS.ENQUIRIES_MANAGE), updateEnquiryStatus);

export default router;