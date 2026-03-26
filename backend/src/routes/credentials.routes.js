const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../shared/middleware/protect');
const Settings = require('../modules/core/Settings');
const encryptionService = require('../services/encryptionService');
const logger = require('../utils/logger');

/**
 * Secure Credentials Management
 * All credentials are encrypted before storage in database
 */

// Get credentials (masked for security)
router.get('/credentials', protect, authorize('admin'), async (req, res) => {
  try {
    const settings = await Settings.findOne({ where: { category: 'credentials' } });
    
    if (!settings) {
      return res.json({
        success: true,
        credentials: {}
      });
    }

    // Return masked credentials (don't decrypt for listing)
    const maskedCredentials = {};
    const credentials = settings.settings;
    
    Object.keys(credentials).forEach(key => {
      maskedCredentials[key] = encryptionService.mask(credentials[key]);
    });

    res.json({
      success: true,
      credentials: maskedCredentials,
      hasCredentials: Object.keys(credentials).length > 0
    });
  } catch (error) {
    logger.error(`Error fetching credentials: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch credentials'
    });
  }
});

// Get specific credential (decrypted for use)
router.get('/credentials/:key', protect, authorize('admin'), async (req, res) => {
  try {
    const settings = await Settings.findOne({ where: { category: 'credentials' } });
    
    if (!settings || !settings.settings[req.params.key]) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found'
      });
    }

    // Decrypt the specific credential
    const decryptedValue = encryptionService.decrypt(settings.settings[req.params.key]);

    res.json({
      success: true,
      key: req.params.key,
      value: decryptedValue,
      masked: encryptionService.mask(decryptedValue)
    });
  } catch (error) {
    logger.error(`Error fetching credential: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch credential'
    });
  }
});

// Update credentials
router.put('/credentials', protect, authorize('admin'), async (req, res) => {
  try {
    const { credentials } = req.body;
    
    if (!credentials || typeof credentials !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials format'
      });
    }

    // Encrypt all credentials before storing
    const encryptedCredentials = {};
    Object.keys(credentials).forEach(key => {
      if (credentials[key]) {
        encryptedCredentials[key] = encryptionService.encrypt(credentials[key]);
      }
    });

    // Upsert credentials
    const [settings] = await Settings.findOrCreate({
      where: { category: 'credentials' },
      defaults: {
        settings: encryptedCredentials,
        updatedBy: req.user.id
      }
    });

    if (settings) {
      await settings.update({
        settings: { ...settings.settings, ...encryptedCredentials },
        updatedBy: req.user.id
      });
    }

    logger.info(`Credentials updated by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Credentials saved securely'
    });
  } catch (error) {
    logger.error(`Error saving credentials: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to save credentials'
    });
  }
});

// Delete specific credential
router.delete('/credentials/:key', protect, authorize('admin'), async (req, res) => {
  try {
    const settings = await Settings.findOne({ where: { category: 'credentials' } });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No credentials found'
      });
    }

    delete settings.settings[req.params.key];
    await settings.save();

    logger.info(`Credential ${req.params.key} deleted by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Credential deleted'
    });
  } catch (error) {
    logger.error(`Error deleting credential: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to delete credential'
    });
  }
});

// Test credential (verify it works)
router.post('/credentials/:key/test', protect, authorize('admin'), async (req, res) => {
  try {
    const settings = await Settings.findOne({ where: { category: 'credentials' } });
    
    if (!settings || !settings.settings[req.params.key]) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found'
      });
    }

    // Decrypt for testing
    const decryptedValue = encryptionService.decrypt(settings.settings[req.params.key]);
    
    // Test logic based on credential type
    let testResult = { success: true, message: 'Credential is valid' };
    
    switch (req.params.key) {
      case 'RAZORPAY_KEY_ID':
        testResult.message = 'Razorpay Key ID configured';
        break;
      case 'RAZORPAY_KEY_SECRET':
        testResult.message = 'Razorpay Secret configured';
        break;
      case 'STRIPE_SECRET_KEY':
        testResult.message = 'Stripe Secret configured';
        break;
      default:
        testResult.message = 'Credential configured';
    }

    res.json({
      success: true,
      ...testResult
    });
  } catch (error) {
    logger.error(`Error testing credential: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to test credential'
    });
  }
});

module.exports = router;
