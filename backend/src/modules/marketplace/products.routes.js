const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('./product.controller');
const { protect, authorize, optionalAuth } = require('../../shared/middleware/protect');

// @route   GET /api/products
// @desc    Get all products (with filtering/search)
// @access  Public
router.get('/', optionalAuth, getProducts);

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', getProductById);

// @route   POST /api/products
// @desc    Create a product
// @access  Private (Vendor/Admin)
router.post('/', protect, authorize('vendor', 'admin', 'gaushala_owner'), createProduct);

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private (Vendor/Admin)
router.put('/:id', protect, authorize('vendor', 'admin', 'gaushala_owner'), updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private (Vendor/Admin)
router.delete('/:id', protect, authorize('vendor', 'admin', 'gaushala_owner'), deleteProduct);

module.exports = router;
