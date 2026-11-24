import express from 'express';
import { body } from 'express-validator';
import {
  getStaff,
  createStaff,
  updateStaffPermissions,
  toggleStaffStatus
} from '../controllers/staffController.js';
import { protect } from '../middleware/auth.js';
import { ownerOnly } from '../middleware/permissions.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.use(protect, ownerOnly);

router.get('/', getStaff);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().isLength({ min: 10 }).withMessage('Valid phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate
  ],
  createStaff
);

router.patch('/:id/permissions', updateStaffPermissions);
router.patch('/:id/status', toggleStaffStatus);

export default router;