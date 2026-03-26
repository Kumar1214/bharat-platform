const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, productValidations } = require('../middleware/validation');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getFeaturedProducts,
  getTrendingProducts
} = require('../controllers/productController');

// Include other resource routers
const reviewRouter = require('./review.routes');
const variantRouter = require('./productVariant.routes');

// Re-route into other resource routers
router.use('/:productId/reviews', reviewRouter);
router.use('/:productId/variants', variantRouter);

// Public routes
router.route('/')
  .get(getProducts)
  .post(protect, authorize('admin', 'vendor'), validate(productValidations.create), createProduct);

router.route('/category/:slug').get(getProductsByCategory);
router.route('/featured').get(getFeaturedProducts);
router.route('/trending').get(getTrendingProducts);

// Private routes for vendors and admins
router.route('/:id')
  .get(getProduct)
  .put(protect, authorize('admin', 'vendor'), validate(productValidations.update), updateProduct)
  .delete(protect, authorize('admin', 'vendor'), deleteProduct);

module.exports = router;