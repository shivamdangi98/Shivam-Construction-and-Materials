import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 });
    return sendSuccess(res, 'Categories retrieved', categories);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image, displayOrder } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const category = await Category.create({
      name,
      slug,
      description,
      image,
      displayOrder: displayOrder || 0
    });

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'CREATE_CATEGORY',
      targetType: 'Category',
      targetId: category._id.toString(),
      metadata: { name: category.name }
    });

    return sendSuccess(res, 'Category created successfully', category, 201);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!category) {
      return sendError(res, 'Category not found', 404);
    }

    return sendSuccess(res, 'Category updated successfully', category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, 'Category not found', 404);
    }

    // Check if category has active products
    const productCount = await Product.countDocuments({ category: category._id, isActive: true });
    if (productCount > 0) {
      return sendError(res, `Cannot delete category with ${productCount} active products. Reassign them first.`, 400);
    }

    category.isActive = false;
    await category.save();

    return sendSuccess(res, 'Category deactivated successfully');
  } catch (error) {
    next(error);
  }
};