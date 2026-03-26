// src/shared/services/settings/adapters/EnvSettingsAdapter.js
const logger = require('../../../../utils/logger');

class EnvSettingsAdapter {
  constructor() {
    // Define which environment variables should be accessible to the settings system
    this.allowedKeys = {
      app: [
        'NODE_ENV',
        'APP_NAME',
        'APP_VERSION',
        'API_BASE_URL',
        'CLIENT_URL',
        'GOOGLE_CLIENT_ID',
        'FACEBOOK_CLIENT_ID',
        'TWITTER_CLIENT_ID',
        'GOOGLE_MAPS_API_KEY',
        'MAPBOX_ACCESS_TOKEN'
      ],
      ecommerce: [
        'SHIPPING_ENABLED',
        'TAX_RATE',
        'MIN_ORDER_AMOUNT',
        'FREE_SHIPPING_THRESHOLD',
        'ORDER_PREFIX',
        'ENABLE_GUEST_CHECKOUT',
        'ENABLE_COD',
        'ENABLE_ONLINE_PAYMENT',
        'ENABLE_RAZORPAY',
        'ENABLE_STRIPE',
        'ENABLE_PAYPAL'
      ],
      payment: [
        'RAZORPAY_KEY_ID',
        'RAZORPAY_KEY_SECRET',
        'STRIPE_PUBLIC_KEY',
        'STRIPE_SECRET_KEY',
        'PAYPAL_CLIENT_ID',
        'PAYPAL_SECRET',
        'RAZORPAY_WEBHOOK_SECRET',
        'STRIPE_WEBHOOK_SECRET'
      ],
      shipping: [
        'SHIPROCKET_API_BASE',
        'SHIPROCKET_TOKEN',
        'SHIPROCKET_IS_DEFAULT',
        'DHL_API_BASE',
        'DHL_API_KEY',
        'DHL_IS_DEFAULT',
        'INDIAPOST_API_BASE',
        'INDIAPOST_USERNAME',
        'INDIAPOST_PASSWORD',
        'INDIAPOST_CUSTOMER_CODE',
        'INDIAPOST_IS_DEFAULT'
      ],
      affiliate: [
        'AFFILIATE_ENABLED',
        'AFFILIATE_COMMISSION_RATE',
        'AFFILIATE_MINIMUM_PAYOUT',
        'AFFILIATE_COOKIE_DURATION',
        'AFFILIATE_PAYMENT_CYCLE',
        'AFFILIATE_APPROVAL_REQUIRED'
      ],
      database: [
        'DB_HOST',
        'DB_PORT',
        'DB_NAME',
        'DB_USER',
        'DB_SSL'
      ],
      email: [
        'EMAIL_FROM',
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_USER',
        'SMTP_PASS',
        'SENDGRID_API_KEY',
        'MAILGUN_API_KEY'
      ],
      storage: [
        'FILE_UPLOAD_PATH',
        'MAX_FILE_UPLOAD',
        'ALLOWED_FILE_TYPES',
        'CLOUDINARY_CLOUD_NAME',
        'CLOUDINARY_API_KEY',
        'CLOUDINARY_API_SECRET'
      ],
      security: [
        'JWT_SECRET',
        'JWT_EXPIRE',
        'PASSWORD_RESET_EXPIRE',
        'EMAIL_VERIFICATION_EXPIRE',
        'RATE_LIMIT_WINDOW_MS',
        'RATE_LIMIT_MAX'
      ]
    };
  }

  /**
   * Get settings from environment variables
   * @param {string} category - Settings category
   * @returns {Object} Settings object
   */
  get(category) {
    try {
      const allowedKeys = this.allowedKeys[category] || [];
      const settings = {};

      for (const key of allowedKeys) {
        const envKey = key.toUpperCase();
        const envValue = process.env[envKey];

        if (envValue !== undefined) {
          // Convert string values to appropriate types
          settings[this.toCamelCase(key.toLowerCase())] = this.convertValueType(envValue);
        }
      }

      return settings;
    } catch (error) {
      logger.error(`EnvSettingsAdapter.get error: ${error.message}`);
      return {};
    }
  }

  /**
   * Convert environment variable string value to appropriate type
   * @param {string} value - Environment variable value
   * @returns {*} Converted value
   */
  convertValueType(value) {
    // Check for boolean values
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;

    // Check for numeric values
    if (!isNaN(value) && value.trim() !== '') {
      // Check if it's an integer or float
      return value.includes('.') ? parseFloat(value) : parseInt(value, 10);
    }

    // Check for JSON objects/arrays
    if (value.startsWith('{') || value.startsWith('[')) {
      try {
        return JSON.parse(value);
      } catch (e) {
        // If JSON parsing fails, return as string
        return value;
      }
    }

    // Return as string
    return value;
  }

  /**
   * Convert snake_case to camelCase
   * @param {string} str - String to convert
   * @returns {string} CamelCase string
   */
  toCamelCase(str) {
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
  }

  /**
   * Get all allowed environment variables
   * @returns {Object} All settings grouped by category
   */
  getAll() {
    const allSettings = {};

    for (const [category, keys] of Object.entries(this.allowedKeys)) {
      allSettings[category] = this.get(category);
    }

    return allSettings;
  }
}

module.exports = EnvSettingsAdapter;