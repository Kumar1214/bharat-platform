const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  calculateShipping,
  createShippingLabel,
  trackShipment,
  getShippingProviders,
  compareShippingRates,
  cancelShipment
} = require('../controllers/shippingController');

// Public routes
router.post('/calculate', calculateShipping);
router.get('/providers', getShippingProviders);
router.post('/compare', compareShippingRates);
router.get('/track/:trackingNumber', trackShipment);

// Private routes for creating labels and managing shipments
router.use(protect);
router.post('/label', authorize('admin', 'vendor'), createShippingLabel);
router.delete('/cancel/:trackingNumber', authorize('admin', 'vendor'), cancelShipment);

module.exports = router;