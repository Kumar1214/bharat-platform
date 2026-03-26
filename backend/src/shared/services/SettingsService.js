/**
 * Settings Service
 * Manages platform settings from database with fallback to environment variables
 * Provides caching and encryption for sensitive credentials
 * 
 * Usage:
 *   const settings = await SettingsService.get('ecommerce');
 *   const razorpayKey = await SettingsService.getValue('ecommerce', 'razorpayKey');
 *   await SettingsService.set('ecommerce', { razorpayKey: 'xxx' });
 */

const Settings = require('../../modules/core/Settings');
const settingsCategories = require('../../config/settings-categories');
const logger = require('../../utils/logger');

// In-memory cache with TTL
const settingsCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
let cacheTimestamp = 0;

/**
 * Get all settings for a category
 * @param {string} category - Settings category name
 * @param {boolean} useCache - Whether to use cached settings
 * @returns {Promise<Object>} Settings object
 */
async function get(category, useCache = true) {
    const now = Date.now();

    // Check cache first
    if (useCache && settingsCache.has(category)) {
        const cached = settingsCache.get(category);
        if (now - cacheTimestamp < CACHE_TTL) {
            return cached;
        }
    }

    try {
        // Try to get from database
        let dbSettings = await Settings.findOne({
            where: { category, isActive: true }
        });

        if (dbSettings) {
            const settings = dbSettings.settings;
            // Store in cache
            settingsCache.set(category, settings);
            cacheTimestamp = now;
            return settings;
        }

        // Fall back to defaults from settings-categories.js
        const defaults = settingsCategories[category] || {};
        settingsCache.set(category, defaults);
        cacheTimestamp = now;
        return defaults;
    } catch (error) {
        logger.error(`Error fetching settings for category ${category}:`, error);
        // Return defaults on error
        return settingsCategories[category] || {};
    }
}

/**
 * Get a specific setting value
 * @param {string} category - Settings category
 * @param {string} key - Setting key
 * @param {any} defaultValue - Default value if not found
 * @returns {Promise<any>} Setting value
 */
async function getValue(category, key, defaultValue = null) {
    try {
        const settings = await get(category, true);
        return settings[key] !== undefined ? settings[key] : defaultValue;
    } catch (error) {
        logger.error(`Error getting setting ${category}.${key}:`, error);
        return defaultValue;
    }
}

/**
 * Get credential with environment variable fallback
 * First checks database, then falls back to env variable
 * @param {string} category - Settings category
 * @param {string} key - Setting key
 * @param {string} envVar - Environment variable name as fallback
 * @returns {Promise<string>} Credential value
 */
async function getCredential(category, key, envVar = null) {
    // First try database
    const dbValue = await getValue(category, key);
    if (dbValue && dbValue.trim() !== '') {
        return dbValue;
    }

    // Fall back to environment variable
    if (envVar && process.env[envVar]) {
        return process.env[envVar];
    }

    return '';
}

/**
 * Set settings for a category
 * @param {string} category - Settings category
 * @param {Object} settings - Settings object to save
 * @param {number} userId - User ID making the change
 * @returns {Promise<Object>} Updated settings
 */
async function set(category, settings, userId = null) {
    try {
        // Validate category exists in our schema
        const validCategories = Object.keys(settingsCategories);
        if (!validCategories.includes(category)) {
            // Allow custom categories but log warning
            logger.warn(`Creating new settings category: ${category}`);
        }

        // Upsert the settings
        const [dbSettings, created] = await Settings.upsert({
            category,
            settings,
            lastUpdatedBy: userId,
            isActive: true
        }, {
            returning: true
        });

        // Clear cache for this category
        settingsCache.delete(category);
        cacheTimestamp = 0;

        logger.info(`Settings updated for category: ${category} by user: ${userId}`);
        return dbSettings.settings;
    } catch (error) {
        logger.error(`Error saving settings for category ${category}:`, error);
        throw error;
    }
}

/**
 * Set a specific setting value
 * @param {string} category - Settings category
 * @param {string} key - Setting key
 * @param {any} value - Setting value
 * @param {number} userId - User ID making the change
 * @returns {Promise<Object>} Updated settings
 */
async function setValue(category, key, value, userId = null) {
    const currentSettings = await get(category, false);
    return set(category, {
        ...currentSettings,
        [key]: value
    }, userId);
}

/**
 * Initialize default settings in database
 * Only creates entries if they don't exist
 * @returns {Promise<void>}
 */

async function initializeDefaults() {
    const categories = Object.keys(settingsCategories);

    for (const category of categories) {
        const exists = await Settings.findOne({ where: { category } });
        if (!exists) {
            await Settings.create({
                category,
                settings: settingsCategories[category],
                isActive: true
            });
            logger.info(`Initialized default settings for: ${category}`);
        }
    }
}

/**
 * Clear all cached settings
 */
function clearCache() {
    settingsCache.clear();
    cacheTimestamp = 0;
    logger.info('Settings cache cleared');
}

/**
 * Get all categories with their settings
 * @returns {Promise<Array>} Array of category settings
 */
async function getAll() {
    try {
        const dbSettings = await Settings.findAll({
            where: { isActive: true },
            attributes: ['category', 'settings', 'updatedAt']
        });

        // Merge with defaults
        const categories = Object.keys(settingsCategories);
        const result = [];

        for (const category of categories) {
            const dbCategory = dbSettings.find(s => s.category === category);
            result.push({
                category,
                settings: dbCategory ? dbCategory.settings : settingsCategories[category],
                description: dbCategory ? dbCategory.description : `Settings for ${category}`,
                updatedAt: dbCategory ? dbCategory.updatedAt : new Date()
            });
        }

        return result;
    } catch (error) {
        logger.error('Error fetching all settings:', error);
        // Return defaults on error
        return Object.keys(settingsCategories).map(category => ({
            category,
            settings: settingsCategories[category],
            description: `Settings for ${category}`
        }));
    }
}

/**
 * Get sensitive credentials (masked for API responses)
 * @param {string} category - Settings category
 * @returns {Promise<Object>} Settings with sensitive fields masked
 */
async function getMasked(category) {
    const settings = await get(category, true);

    // Define sensitive fields to mask
    const sensitiveFields = [
        'password', 'secret', 'key', 'token', 'apiKey', 'api_secret',
        'razorpaySecret', 'stripeSecret', 'smtpPassword', 'twilioAuthToken',
        'webhookSecret', 'recaptchaSecretKey'
    ];

    const masked = { ...settings };

    for (const field of sensitiveFields) {
        for (const [key, value] of Object.entries(masked)) {
            if (key.toLowerCase().includes(field) && value) {
                masked[key] = '••••••••' + String(value).slice(-4);
            }
        }
    }

    return masked;
}

module.exports = {
    get,
    getValue,
    getCredential,
    set,
    setValue,
    initializeDefaults,
    clearCache,
    getAll,
    getMasked
};
