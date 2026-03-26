/**
 * Settings Routes
 * API routes for platform settings management
 */

const express = require('express');
const router = express.Router();

const {
    getAllSettings,
    getSettingsByCategory,
    updateSettings,
    updateSettingValue,
    getSettingsMetadata,
    initializeSettings,
    clearSettingsCache,
    exportSettings
} = require('./settings.controller');

const { protect, authorize } = require('../../shared/middleware/protect');

// All settings routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

// Settings CRUD routes
router.get('/', getAllSettings);
router.get('/metadata/categories', getSettingsMetadata);
router.get('/export', exportSettings);
router.post('/initialize', initializeSettings);
router.post('/cache/clear', clearSettingsCache);

// Category-specific routes
router.get('/:category', getSettingsByCategory);
router.put('/:category', updateSettings);
router.patch('/:category/:key', updateSettingValue);

module.exports = router;
