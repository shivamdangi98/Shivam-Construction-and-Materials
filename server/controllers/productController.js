import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { AdminActivity } from '../models/AdminActivity.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      inStock,
      isFeatured,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) {
        query.category = cat._id;
      }
    }

    if (brand) {
      const brandsArray = brand.split(',').map(b => b.trim());
      query.brand = { $in: brandsArray };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (inStock === 'true') {
      query.isAvailable = true;
      query.stock = { $gt: 0 };
    }

    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { price: 1 };
    else if (sort === 'price_desc') sortOptions = { price: -1 };
    else if (sort === 'name_asc') sortOptions = { name: 1 };
    else if (sort === 'featured') sortOptions = { isFeatured: -1, createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    return sendSuccess(res, 'Products retrieved successfully', products, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category', 'name slug description');

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    // Related products from the same category
    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      isActive: true
    }).limit(4);

    return sendSuccess(res, 'Product details retrieved', {
      product,
      relatedProducts
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const productData = req.body;
    if (!productData.slug && productData.name) {
      productData.slug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    const product = await Product.create(productData);

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'CREATE_PRODUCT',
      targetType: 'Product',
      targetId: product._id.toString(),
      metadata: { name: product.name, price: product.price, unit: product.unit }
    });

    return sendSuccess(res, 'Product created successfully', product, 201);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('category', 'name slug');

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'UPDATE_PRODUCT',
      targetType: 'Product',
      targetId: product._id.toString(),
      metadata: { name: product.name, price: product.price, stock: product.stock }
    });

    return sendSuccess(res, 'Product updated successfully', product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    // Soft delete by deactivating or hard delete if owner
    product.isActive = false;
    await product.save();

    await AdminActivity.create({
      performedBy: req.user._id,
      performerName: req.user.name,
      action: 'DELETE_PRODUCT',
      targetType: 'Product',
      targetId: product._id.toString(),
      metadata: { name: product.name }
    });

    return sendSuccess(res, 'Product deactivated successfully');
  } catch (error) {
    next(error);
  }
};

export const getBrands = async (req, res, next) => {
  try {
    const brands = await Product.distinct('brand', { isActive: true });
    return sendSuccess(res, 'Brands retrieved', brands.filter(Boolean));
  } catch (error) {
    next(error);
  }
};