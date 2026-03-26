const express = require('express');
const router = express.Router();

// Import existing vendor routes from marketplace
const vendorDashboardRouter = require('../../modules/marketplace/vendor.routes');

// Mount existing routes
router.use('/', vendorDashboardRouter);

module.exports = router;
