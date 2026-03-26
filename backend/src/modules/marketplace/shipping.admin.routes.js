const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../shared/middleware/protect');
const shippingController = require('./shipping.controller');

// All shipping routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

// Shipping routes
router.get('/shipping/rules', shippingController.getAllRules);
router.get('/shipping/rules/:id', shippingController.getRuleById);
router.post('/shipping/rules', shippingController.createRule);
router.put('/shipping/rules/:id', shippingController.updateRule);
router.delete('/shipping/rules/:id', shippingController.deleteRule);
router.get('/shipping/carriers', shippingController.getAllCarriers);
router.put('/shipping/carriers/:id', shippingController.updateCarrier);
router.get('/shipping/orders', shippingController.getShippingOrders);
router.put('/shipping/orders/:id/tracking', shippingController.updateTracking);

module.exports = router;