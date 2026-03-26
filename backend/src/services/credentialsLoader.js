/**
 * Credentials Loader Service
 * Loads encrypted credentials from database on startup
 * Provides runtime access to credentials without process.env
 * 
 * Usage:
 *   const credentials = require('./services/credentialsLoader');
 *   const razorpayKey = await credentials.get('RAZORPAY_KEY_ID');
 */

const encryptionService = require('./encryptionService');
const Settings = require('../modules/core/Settings');
const logger = require('../utils/logger');

class CredentialsLoader {
  constructor() {
    this.cache = new Map();
    this.loaded = false;
  }

  /**
   * Load all credentials from database on startup
   */
  async load() {
    try {
      logger.info('🔐 Loading credentials from database...');
      
      const settings = await Settings.findOne({ 
        where: { category: 'credentials' },
        attributes: ['settings']
      });

      if (!settings) {
        logger.warn('⚠️  No credentials found in database. Using environment variables as fallback.');
        this.loaded = true;
        return;
      }

      const encryptedCredentials = settings.settings || {};
      let loadedCount = 0;

      // Decrypt each credential and cache it
      for (const [key, encryptedValue] of Object.entries(encryptedCredentials)) {
        try {
          const decryptedValue = encryptionService.decrypt(encryptedValue);
          this.cache.set(key, decryptedValue);
          loadedCount++;
          logger.debug(`✅ Loaded credential: ${key}`);
        } catch (error) {
          logger.error(`❌ Failed to decrypt ${key}: ${error.message}`);
        }
      }

      this.loaded = true;
      logger.info(`✅ Loaded ${loadedCount} credentials from database`);
      
    } catch (error) {
      logger.error(`❌ Failed to load credentials: ${error.message}`);
      logger.warn('⚠️  Falling back to environment variables');
      this.loaded = true; // Mark as loaded to prevent blocking startup
    }
  }

  /**
   * Get a credential value
   * Falls back to process.env if not in database
   * 
   * @param {string} key - Credential key (e.g., 'RAZORPAY_KEY_ID')
   * @returns {string|undefined} - Decrypted credential value
   */
  async get(key) {
    // If not loaded yet, load now
    if (!this.loaded) {
      await this.load();
    }

    // Try cache first
    const cachedValue = this.cache.get(key);
    if (cachedValue) {
      return cachedValue;
    }

    // Fallback to environment variable
    const envValue = process.env[key];
    if (envValue) {
      logger.debug(`Using environment variable for ${key}`);
      return envValue;
    }

    logger.warn(`Credential ${key} not found in database or environment`);
    return undefined;
  }

  /**
   * Get credential synchronously (from cache only)
   * Use only after load() has completed
   */
  getSync(key) {
    const cachedValue = this.cache.get(key);
    if (cachedValue) {
      return cachedValue;
    }
    return process.env[key];
  }

  /**
   * Check if a credential exists
   */
  has(key) {
    return this.cache.has(key) || !!process.env[key];
  }

  /**
   * Get all credential keys (masked for security)
   */
  getKeys() {
    return Array.from(this.cache.keys());
  }

  /**
   * Clear cache (for testing or credential rotation)
   */
  clear() {
    this.cache.clear();
    this.loaded = false;
  }

  /**
   * Reload credentials from database
   */
  async reload() {
    this.clear();
    await this.load();
  }
}

// Singleton instance
const credentialsLoader = new CredentialsLoader();

module.exports = credentialsLoader;
