/**
 * Database Auto-Configuration & Consistency Fix
 * ─── 🟡 GAUGYAN PRODUCTION STANDARD ────────────────
 */
const { sequelize } = require('../models');
const Settings = require('../modules/core/Settings');
const logger = require('./logger');

const fixProductionDb = async () => {
    try {
        logger.info('🔍 Checking database consistency...');
        
        // 1. Sync models if tables are missing (careful in prod, but needed for fresh installs)
        await sequelize.sync({ alter: false });
        logger.info('✅ Database schema synchronized');

        // 2. Check if settings table is populated
        const settingsCount = await Settings.count();
        if (settingsCount === 0) {
            logger.info('⚠️ Settings table empty. Initializing defaults...');
            const settingsCategories = require('../../config/settings-categories');
            const SettingsService = require('../shared/services/SettingsService');
            await SettingsService.initializeDefaults();
            logger.info('✅ Default settings initialized');
        }

        return true;
    } catch (error) {
        logger.error('❌ Database fix-up failed: ' + error.message);
        return false;
    }
};

module.exports = fixProductionDb;
