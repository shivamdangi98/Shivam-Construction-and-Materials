import express from 'express';
import { body } from 'express-validator';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';
import { PERMISSIONS } from '../config/constants.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    validate
  ],
  createCategory
);

router.put(
  '/:id',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  updateCategory
);

router.delete(
  '/:id',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  deleteCategory
);

export default router;