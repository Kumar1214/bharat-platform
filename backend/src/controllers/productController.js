const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const ProductCategory = require('../models/ProductCategory');
const ProductAttribute = require('../models/ProductAttribute');
const ProductVariant = require('../models/ProductVariant');
const Review = require('../models/Review');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      category,
      brand,
      minPrice,
      maxPrice,
      search,
      featured,
      trending,
      status
    } = req.query;

    // Build query object
    // If status is provided as empty string, it means "All"
    const query = {};
    if (status) {
      query.status = status;
    } else if (status === undefined) {
      // For general public, default to published
      query.status = 'published';
    }

    if (category) {
      const categoryRecord = await Category.findOne({ where: { slug: category } });
      if (categoryRecord) {
        query.categoryId = categoryRecord.id;
      }
    }

    if (brand) {
      const brandRecord = await Brand.findOne({ where: { slug: brand } });
      if (brandRecord) {
        query.brandId = brandRecord.id;
      }
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) query.price[Op.lte] = parseFloat(maxPrice);
    }

    if (featured) {
      query.featured = featured === 'true';
    }

    if (trending) {
      query.trending = trending === 'true';
    }

    if (search) {
      query[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { shortDescription: { [Op.like]: `%${search}%` } }
      ];
    }

    // Calculate pagination
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    // Determine sort order
    const sortArray = [];
    if (sort) {
      const sortDirection = sort.startsWith('-') ? 'DESC' : 'ASC';
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      sortArray.push([sortField, sortDirection]);
    }

    // Find products with associations
    const products = await Product.findAndCountAll({
      where: query,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'slug']
        }
      ],
      limit: parseInt(limit, 10),
      offset,
      order: sortArray
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(products.count / parseInt(limit, 10));
    const hasNextPage = parseInt(page, 10) < totalPages;
    const hasPrevPage = parseInt(page, 10) > 1;

    res.status(200).json({
      success: true,
      count: products.rows.length,
      total: products.count,
      page: parseInt(page, 10),
      totalPages,
      hasNextPage,
      hasPrevPage,
      data: products.rows
    });
  } catch (error) {
    logger.error(`Error getting products: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products'
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: ProductCategory,
          as: 'productCategories',
          include: [{
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
          }]
        },
        {
          model: ProductVariant,
          as: 'variants',
          attributes: ['id', 'name', 'sku', 'price', 'salePrice', 'stockQuantity', 'isActive']
        },
        {
          model: Review,
          as: 'reviews',
          attributes: ['id', 'userId', 'rating', 'title', 'comment', 'createdAt'],
          where: { status: 'approved' },
          required: false
        }
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    logger.error(`Error getting product: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product'
    });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const productData = {
      ...req.body,
      vendorId: req.user.id
    };

    // Create product
    const product = await Product.create(productData);

    // Handle categories if provided
    if (req.body.categories && Array.isArray(req.body.categories)) {
      for (const categoryId of req.body.categories) {
        await ProductCategory.create({
          productId: product.id,
          categoryId,
          isPrimary: req.body.primaryCategoryId === categoryId
        });
      }
    }

    // Handle attributes if provided
    if (req.body.attributes && Array.isArray(req.body.attributes)) {
      for (const attr of req.body.attributes) {
        await ProductAttribute.create({
          productId: product.id,
          attributeId: attr.attributeId,
          attributeValueId: attr.attributeValueId,
          isDefault: attr.isDefault
        });
      }
    }

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    logger.error(`Error creating product: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user owns the product (for vendors)
    if (req.user.role === 'vendor' && product.vendorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product'
      });
    }

    // Update product
    const updatedProduct = await product.update(req.body);

    // Handle categories if provided
    if (req.body.categories && Array.isArray(req.body.categories)) {
      // Remove existing categories
      await ProductCategory.destroy({ where: { productId: product.id } });

      // Add new categories
      for (const categoryId of req.body.categories) {
        await ProductCategory.create({
          productId: product.id,
          categoryId,
          isPrimary: req.body.primaryCategoryId === categoryId
        });
      }
    }

    // Handle attributes if provided
    if (req.body.attributes && Array.isArray(req.body.attributes)) {
      // Remove existing attributes
      await ProductAttribute.destroy({ where: { productId: product.id } });

      // Add new attributes
      for (const attr of req.body.attributes) {
        await ProductAttribute.create({
          productId: product.id,
          attributeId: attr.attributeId,
          attributeValueId: attr.attributeValueId,
          isDefault: attr.isDefault
        });
      }
    }

    res.status(200).json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    logger.error(`Error updating product: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user owns the product (for vendors)
    if (req.user.role === 'vendor' && product.vendorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product'
      });
    }

    await product.destroy();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    logger.error(`Error deleting product: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
};

// @desc    Get products by category
// @route   GET /api/products/category/:slug
// @access  Public
exports.getProductsByCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ where: { slug: req.params.slug } });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const products = await Product.findAll({
      where: {
        categoryId: category.id,
        status: 'published'
      },
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    logger.error(`Error getting products by category: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products by category'
    });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: {
        featured: true,
        status: 'published'
      },
      limit: 10,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    logger.error(`Error getting featured products: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured products'
    });
  }
};

// @desc    Get trending products
// @route   GET /api/products/trending
// @access  Public
exports.getTrendingProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: {
        trending: true,
        status: 'published'
      },
      limit: 10,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    logger.error(`Error getting trending products: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching trending products'
    });
  }
};