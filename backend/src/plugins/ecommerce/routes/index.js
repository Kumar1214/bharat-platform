const express = require('express');
const router = express.Router();

// Import existing marketplace module routes
// Import existing marketplace module routes
const productsRouter = require('../../../modules/marketplace/products.routes');
const ordersRouter = require('../../../modules/marketplace/orders.routes');
const vendorsRouter = require('../../../modules/marketplace/vendors.routes');

// Mount existing routes
router.use('/products', productsRouter);
router.use('/orders', ordersRouter);
router.use('/vendors', vendorsRouter);

module.exports = router;
