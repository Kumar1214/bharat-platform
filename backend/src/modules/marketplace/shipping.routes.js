const express = require('express');
const router = express.Router();
const {
    getAllRules,
    createRule,
    updateRule,
    deleteRule,
    getShippingOrders,
    updateTracking
} = require('./shipping.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

// Public route for calculation during checkout
// router.post('/calculate', calculateShipping);

// Admin routes for rule management
router.use(protect);
router.use(authorize('admin'));

router.route('/rules')
    .get(getAllRules)
    .post(createRule);

router.route('/rules/:id')
    .put(updateRule)
    .delete(deleteRule);

module.exports = router;
