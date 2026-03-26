const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../shared/middleware/protect');
const {
    getAllHsnCodes,
    getHsnCode,
    getGstRate,
    getGstRateByCategory,
    createHsnCode,
    updateHsnCode,
    deleteHsnCode,
    seedHsnCodes,
    getCategories,
    calculateGst
} = require('./hsn.controller');

// Public routes
router.get('/', getAllHsnCodes);
router.get('/categories', getCategories);
router.get('/calculate-gst', calculateGst);
router.get('/code/:code', getHsnCode);
router.get('/code/:code/rate', getGstRate);
router.get('/category/:category/rate', getGstRateByCategory);

// Admin routes
router.post('/seed', protect, authorize('admin'), seedHsnCodes);
router.post('/', protect, authorize('admin'), createHsnCode);
router.put('/:id', protect, authorize('admin'), updateHsnCode);
router.delete('/:id', protect, authorize('admin'), deleteHsnCode);

module.exports = router;
