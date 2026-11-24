import express from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getBrands
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';
import { PERMISSIONS } from '../config/constants.js';
import { validate } from '../middleware/validator.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/brands', getBrands);
router.get('/:slug', getProductBySlug);

router.post(
  '/',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('category').notEmpty().withMessage('Category ID is required'),
    body('brand').notEmpty().withMessage('Brand is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
    body('unit').notEmpty().withMessage('Unit is required'),
    validate
  ],
  createProduct
);

router.put(
  '/:id',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  updateProduct
);

router.delete(
  '/:id',
  protect,
  requirePermission(PERMISSIONS.PRODUCTS_MANAGE),
  deleteProduct
);

export default router;