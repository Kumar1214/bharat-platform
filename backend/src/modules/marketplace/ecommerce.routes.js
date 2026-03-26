const express = require('express');
const router = express.Router();
const {
    registerVendor,
    getVendorProfile,
    getAllVendors,
    updateVendorStatus
} = require('./vendor.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

// Vendor Routes
router.post('/vendors', protect, authorize('vendor'), registerVendor);
router.get('/vendors/me', protect, authorize('vendor', 'admin'), getVendorProfile);
router.get('/vendors', protect, authorize('admin'), getAllVendors);
router.put('/vendors/:id/status', protect, authorize('admin'), updateVendorStatus);

module.exports = router;
