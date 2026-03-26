// src/shared/services/settings/adapters/DatabaseSettingsAdapter.js
const { sequelize } = require('../../../../shared/config/database');
const logger = require('../../../../shared/config/logger');

class DatabaseSettingsAdapter {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 300000; // 5 minutes
  }

  async get(category) {
    try {
      // Check cache first
      const cacheKey = `settings:${category}`;
      const cached = this.cache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        return cached.data;
      }

      // Query database for settings (Using the "Settings" table from migration)
      let results = [];
      try {
        const [rows] = await sequelize.query(
          'SELECT settings FROM "Settings" WHERE category = ?',
          {
            replacements: [category],
            type: sequelize.QueryTypes.SELECT
          }
        );

        if (rows && rows.settings) {
          try {
            results = typeof rows.settings === 'string' ? JSON.parse(rows.settings) : rows.settings;
          } catch (e) {
            results = {};
          }
        } else {
          results = {};
        }
      } catch (dbError) {
        logger.warn(`DatabaseSettingsAdapter.get warning: ${dbError.message}. Attempting lowercase table...`);
        // Fallback for case sensitivity or different naming
        try {
          const [rows] = await sequelize.query('SELECT settings FROM settings WHERE category = ?', {
            replacements: [category],
            type: sequelize.QueryTypes.SELECT
          });
          results = (rows && rows.settings) ? (typeof rows.settings === 'string' ? JSON.parse(rows.settings) : rows.settings) : {};
        } catch (e2) {
          results = {};
        }
      }

      // Cache the results
      this.cache.set(cacheKey, {
        data: results,
        timestamp: Date.now()
      });

      return results;
    } catch (error) {
      logger.error(`DatabaseSettingsAdapter.get error: ${error.message}`);
      return {};
    }
  }

  /**
   * Set settings in database
   * @param {string} category - Settings category
   * @param {Object} settings - Settings object
   * @param {number} userId - User ID for audit trail
   * @returns {Promise<Object>} Updated settings
   */
  async set(category, settings, userId = null) {
    try {
      const settingsJson = JSON.stringify(settings);

      await sequelize.query(
        `
        INSERT INTO "Settings" (category, settings, "updatedAt", "createdAt", "updatedBy")
        VALUES (:category, :settings, NOW(), NOW(), :userId)
        ON CONFLICT (category) 
        DO UPDATE SET 
          settings = :settings,
          "updatedAt" = NOW(),
          "updatedBy" = :userId
        `,
        {
          replacements: { category, settings: settingsJson, userId },
          type: sequelize.QueryTypes.INSERT
        }
      );

      // Clear cache for this category
      this.cache.delete(`settings:${category}`);

      return settings;
    } catch (error) {
      logger.error(`DatabaseSettingsAdapter.set error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clear cache for a category
   * @param {string} category - Settings category
   */
  clearCache(category) {
    this.cache.delete(`settings:${category}`);
  }

  /**
   * Clear all cache
   */
  clearAllCache() {
    this.cache.clear();
  }
}

module.exports = DatabaseSettingsAdapter;