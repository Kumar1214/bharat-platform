const crypto = require('crypto');
const logger = require('../utils/logger');

/**
 * Encryption Service for Secure Credential Storage
 * Uses AES-256-GCM for encryption
 */

class EncryptionService {
  constructor() {
    // Get encryption key from environment or generate one
    this.key = process.env.ENCRYPTION_KEY || this.generateKey();
    this.algorithm = 'aes-256-gcm';
  }

  /**
   * Generate a random 32-byte encryption key
   * Store this in .env as ENCRYPTION_KEY
   */
  generateKey() {
    const key = crypto.randomBytes(32).toString('hex');
    logger.warn(`Generated new encryption key: ${key}`);
    logger.warn('IMPORTANT: Add this to your .env file as ENCRYPTION_KEY');
    return key;
  }

  /**
   * Encrypt sensitive data
   * @param {string} text - Plain text to encrypt
   * @returns {string} - Encrypted data with IV and authTag (base64)
   */
  encrypt(text) {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(this.algorithm, Buffer.from(this.key, 'hex'), iv);
      
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const authTag = cipher.getAuthTag().toString('hex');
      
      // Return IV + encrypted data + authTag (all in base64 for storage)
      const result = {
        iv: iv.toString('hex'),
        encryptedData: encrypted,
        authTag: authTag
      };
      
      return JSON.stringify(result);
    } catch (error) {
      logger.error(`Encryption failed: ${error.message}`);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt sensitive data
   * @param {string} encryptedData - JSON string with iv, encryptedData, authTag
   * @returns {string} - Decrypted plain text
   */
  decrypt(encryptedData) {
    try {
      const { iv, encryptedData: data, authTag } = JSON.parse(encryptedData);
      
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        Buffer.from(this.key, 'hex'),
        Buffer.from(iv, 'hex')
      );
      
      decipher.setAuthTag(Buffer.from(authTag, 'hex'));
      
      let decrypted = decipher.update(data, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      logger.error(`Decryption failed: ${error.message}`);
      throw new Error('Decryption failed - credentials may be corrupted');
    }
  }

  /**
   * Mask sensitive value for display (e.g., sk_test_****xxxx)
   */
  mask(value, visibleChars = 4) {
    if (!value || value.length <= visibleChars) {
      return '****';
    }
    return value.substring(0, visibleChars) + '****' + value.substring(value.length - visibleChars);
  }
}

// Singleton instance
const encryptionService = new EncryptionService();

module.exports = encryptionService;
