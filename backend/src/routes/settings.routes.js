// src/routes/settings.routes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../shared/middleware/protect'); // Fixed path
const SettingsManager = require('../shared/services/settings/SettingsManager');
const DatabaseSettingsAdapter = require('../shared/services/settings/adapters/DatabaseSettingsAdapter');
const EnvSettingsAdapter = require('../shared/services/settings/adapters/EnvSettingsAdapter');

// Initialize settings manager
const settingsManager = new SettingsManager(
  new DatabaseSettingsAdapter(),
  new EnvSettingsAdapter()
);

// @desc    Get app settings
// @route   GET /api/settings/app
// @access  Public
router.get('/app', async (req, res) => {
  try {
    const settings = await settingsManager.getAppSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get website settings
// @route   GET /api/settings/website
// @access  Public
router.get('/website', async (req, res) => {
  try {
    const settings = await settingsManager.getWebsiteSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get e-commerce settings
// @route   GET /api/settings/ecommerce
// @access  Public
router.get('/ecommerce', async (req, res) => {
  try {
    const settings = await settingsManager.getEcommerceSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get LMS settings
// @route   GET /api/settings/lms
// @access  Public
router.get('/lms', async (req, res) => {
  try {
    const settings = await settingsManager.getLMSSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get affiliate settings
// @route   GET /api/settings/affiliate
// @access  Public
router.get('/affiliate', async (req, res) => {
  try {
    const settings = await settingsManager.getAffiliateSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get all settings
// @route   GET /api/settings/all
// @access  Private/Admin
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const settings = await settingsManager.getAll();
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update settings
// @route   PUT /api/settings/:category
// @access  Private/Admin
router.put('/:category', protect, authorize('admin'), async (req, res) => {
  try {
    const { category } = req.params;
    const settings = req.body;
    
    const updatedSettings = await settingsManager.set(category, settings, req.user.id);
    res.json({ success: true, data: updatedSettings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;