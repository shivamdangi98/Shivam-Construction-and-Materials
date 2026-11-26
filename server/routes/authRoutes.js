import express from 'express';
import { body } from 'express-validator';
import { registerCustomer, loginUser, logoutUser, getMe, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().isLength({ min: 10 }).withMessage('Valid 10-digit phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate
  ],
  registerCustomer
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().notEmpty().withMessage('Valid email or phone number is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
  ],
  loginUser
);

router.post('/logout', logoutUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

export default router;