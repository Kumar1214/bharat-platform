/**
 * Settings Controller
 * Handles all platform settings CRUD operations from admin dashboard
 */

const SettingsService = require('../../shared/services/SettingsService');
const Settings = require('../core/Settings');
const settingsCategories = require('../../config/settings-categories');
const logger = require('../../middleware/logger');

// ─── 🟡 ISSUE 5 FIX — Unified Service Reloaders ─────────────────────────────
const SERVICE_RELOADERS = {
    credentials: async () => {
        logger.info('🔄 Hot-reloading credentials and services...');
        const credentialsLoader = require('../../services/credentialsLoader');
        await credentialsLoader.reload();

        // 🔴 BLOCKER 3 FIX — Reset Firebase to force re-initialization
        const firebaseAdmin = require('../../shared/config/firebaseAdmin');
        firebaseAdmin.initialized = false;
        logger.info('✅ FirebaseAdmin reset for re-initialization');

        // 🔴 BLOCKER 2/3 FIX — Re-initialize Payment Manager
        const paymentManager = require('../../shared/services/payment/PaymentManager');
        paymentManager.drivers = {}; // Reset drivers
        try {
            await paymentManager.initialize();
            logger.info('✅ PaymentManager re-initialized with new credentials');
        } catch (err) {
            logger.error('❌ PaymentManager re-initialization failed: ' + err.message);
        }

        // Hot-reload Email Transporter if service exists and has reset method
        try {
            const emailService = require('../../shared/services/emailService');
            if (emailService.resetTransporter) {
                emailService.resetTransporter();
                logger.info('✅ Email transporter reset with new credentials');
            }
        } catch (err) {
            logger.warn('Email service reloader skipped: ' + err.message);
        }
    }
};

/**
 * Get all settings categories with their current values
 * GET /api/v1/admin/settings
 */
const getAllSettings = async (req, res) => {
    try {
        const settings = await SettingsService.getAll();

        res.status(200).json({
            success: true,
            data: settings,
            count: settings.length
        });
    } catch (error) {
        logger.error('Error fetching all settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings',
            error: error.message
        });
    }
};

/**
 * Get settings for a specific category
 * GET /api/v1/admin/settings/:category
 */
const getSettingsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const { masked } = req.query;

        // Validate category
        const validCategories = Object.keys(settingsCategories);
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: `Invalid category. Valid categories: ${validCategories.join(', ')}`
            });
        }

        let settings;
        if (masked === 'true') {
            settings = await SettingsService.getMasked(category);
        } else {
            settings = await SettingsService.get(category, true);
        }

        res.status(200).json({
            success: true,
            data: settings,
            category
        });
    } catch (error) {
        logger.error(`Error fetching settings for category ${req.params.category}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings',
            error: error.message
        });
    }
};

/**
 * Update settings for a category
 * PUT /api/v1/admin/settings/:category
 */
const updateSettings = async (req, res) => {
    try {
        const { category } = req.params;
        const settings = req.body;
        const userId = req.user ? req.user.id : null;

        // Validate category
        const validCategories = Object.keys(settingsCategories);
        if (!validCategories.includes(category)) {
            // Allow custom categories but log warning
            logger.warn(`Creating new settings category: ${category}`);
        }

        // Validate settings is an object
        if (!settings || typeof settings !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Settings must be a valid object'
            });
        }

        const updatedSettings = await SettingsService.set(category, settings, userId);

        logger.info(`Settings updated for category: ${category} by user: ${userId}`);

        // ─── 🟡 ISSUE 5 FIX — Apply reloading if needed ────────────────────────
        if (SERVICE_RELOADERS[category]) {
            await SERVICE_RELOADERS[category]();
        }

        res.status(200).json({
            success: true,
            message: `Settings for ${category} updated successfully`,
            data: updatedSettings
        });
    } catch (error) {
        logger.error(`Error updating settings for category ${req.params.category}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to update settings',
            error: error.message
        });
    }
};

/**
 * Update a single setting value
 * PATCH /api/v1/admin/settings/:category/:key
 */
const updateSettingValue = async (req, res) => {
    try {
        const { category, key } = req.params;
        const { value } = req.body;
        const userId = req.user ? req.user.id : null;

        if (value === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Value is required'
            });
        }

        const updatedSettings = await SettingsService.setValue(category, key, value, userId);

        res.status(200).json({
            success: true,
            message: `Setting ${category}.${key} updated successfully`,
            data: { [key]: value }
        });
    } catch (error) {
        logger.error(`Error updating setting ${req.params.category}.${req.params.key}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to update setting',
            error: error.message
        });
    }
};

/**
 * Get all available setting categories metadata
 * GET /api/v1/admin/settings/metadata/categories
 */
const getSettingsMetadata = async (req, res) => {
    try {
        const metadata = {};
        const categories = Object.keys(settingsCategories);

        for (const category of categories) {
            const defaults = settingsCategories[category];

            // Identify credential fields
            const credentialFields = [];
            const booleanFields = [];
            const stringFields = [];
            const numberFields = [];

            for (const [key, value] of Object.entries(defaults)) {
                if (key.toLowerCase().includes('key') ||
                    key.toLowerCase().includes('secret') ||
                    key.toLowerCase().includes('password') ||
                    key.toLowerCase().includes('token')) {
                    credentialFields.push(key);
                } else if (typeof value === 'boolean') {
                    booleanFields.push(key);
                } else if (typeof value === 'string') {
                    stringFields.push(key);
                } else if (typeof value === 'number') {
                    numberFields.push(key);
                }
            }

            metadata[category] = {
                credentialFields,
                booleanFields,
                stringFields,
                numberFields,
                totalFields: Object.keys(defaults).length
            };
        }

        res.status(200).json({
            success: true,
            data: metadata
        });
    } catch (error) {
        logger.error('Error fetching settings metadata:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings metadata',
            error: error.message
        });
    }
};

/**
 * Initialize default settings for all categories
 * POST /api/v1/admin/settings/initialize
 */
const initializeSettings = async (req, res) => {
    try {
        await SettingsService.initializeDefaults();

        res.status(200).json({
            success: true,
            message: 'Settings initialized successfully'
        });
    } catch (error) {
        logger.error('Error initializing settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to initialize settings',
            error: error.message
        });
    }
};

/**
 * Clear settings cache
 * POST /api/v1/admin/settings/cache/clear
 */
const clearSettingsCache = async (req, res) => {
    try {
        SettingsService.clearCache();

        res.status(200).json({
            success: true,
            message: 'Settings cache cleared successfully'
        });
    } catch (error) {
        logger.error('Error clearing settings cache:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clear settings cache',
            error: error.message
        });
    }
};

/**
 * Export sensitive credentials (for backup purposes)
 * GET /api/v1/admin/settings/export
 */
const exportSettings = async (req, res) => {
    try {
        const settings = await SettingsService.getAll();

        // Mask sensitive data in export
        const maskedExport = settings.map(cat => ({
            category: cat.category,
            settings: SettingsService.getMasked(cat.category)
        }));

        res.status(200).json({
            success: true,
            data: maskedExport,
            exportedAt: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error exporting settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to export settings',
            error: error.message
        });
    }
};

module.exports = {
    getAllSettings,
    getSettingsByCategory,
    updateSettings,
    updateSettingValue,
    getSettingsMetadata,
    initializeSettings,
    clearSettingsCache,
    exportSettings
};
