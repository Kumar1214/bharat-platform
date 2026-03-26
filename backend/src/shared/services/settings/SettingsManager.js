// src/shared/services/settings/SettingsManager.js
const DatabaseSettingsAdapter = require('./adapters/DatabaseSettingsAdapter');
const EnvSettingsAdapter = require('./adapters/EnvSettingsAdapter');

class SettingsManager {
  constructor(databaseAdapter, envAdapter) {
    this.databaseAdapter = databaseAdapter || new DatabaseSettingsAdapter();
    this.envAdapter = envAdapter || new EnvSettingsAdapter();
  }

  /**
   * Get settings by category
   * @param {string} category - Settings category
   * @param {string} key - Specific key (optional)
   * @returns {Promise<Object>} Settings object
   */
  async get(category, key = null) {
    // Get settings from database
    const dbSettings = await this.databaseAdapter.get(category);

    // Get settings from environment
    const envSettings = this.envAdapter.get(category);

    // Merge settings with environment taking precedence
    const mergedSettings = this.mergeSettings(dbSettings, envSettings);

    if (key) {
      return mergedSettings[key];
    }

    return mergedSettings;
  }

  /**
   * Set settings for a category
   * @param {string} category - Settings category
   * @param {Object} settings - Settings object
   * @param {number} userId - User ID for audit trail
   * @returns {Promise<Object>} Updated settings
   */
  async set(category, settings, userId = null) {
    // Only update database settings, environment settings are read-only
    return await this.databaseAdapter.set(category, settings, userId);
  }

  /**
   * Get app-specific settings
   * @returns {Promise<Object>} App settings
   */
  async getAppSettings() {
    const appSettings = await this.get('app');
    const envSettings = this.envAdapter.get('app');

    // Return only client-safe settings
    return {
      appName: appSettings.appName || envSettings.APP_NAME || 'Gaugyan World',
      appVersion: appSettings.appVersion || envSettings.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      features: {
        ecommerce: appSettings.ecommerceEnabled !== false,
        lms: appSettings.lmsEnabled !== false,
        astrology: appSettings.astrologyEnabled !== false,
        gaushala: appSettings.gaushalaEnabled !== false,
        entertainment: appSettings.entertainmentEnabled !== false,
        content: appSettings.contentEnabled !== false
      },
      theme: appSettings.theme || 'default',
      language: appSettings.defaultLanguage || 'en',
      currency: appSettings.defaultCurrency || 'INR',
      timezone: appSettings.defaultTimezone || 'Asia/Kolkata',
      apiEndpoints: {
        baseUrl: envSettings.API_BASE_URL || process.env.API_BASE_URL || 'https://api.bharatworld.org/api',
        version: 'v1'
      },
      authProviders: {
        google: !!appSettings.googleClientId,
        facebook: !!appSettings.facebookClientId,
        twitter: !!appSettings.twitterClientId
      }
    };
  }

  /**
   * Get website-specific settings
   * @returns {Promise<Object>} Website settings
   */
  async getWebsiteSettings() {
    const websiteSettings = await this.get('website');
    const seoSettings = await this.get('seo');
    const appearanceSettings = await this.get('appearance');

    return {
      siteTitle: websiteSettings.siteTitle || 'Gaugyan World',
      siteDescription: websiteSettings.siteDescription || 'Your one-stop platform for education, e-commerce, and cultural content',
      siteLogo: websiteSettings.siteLogo || '/bharat-logo.png',
      siteFavicon: websiteSettings.siteFavicon,
      siteUrl: process.env.CLIENT_URL || 'https://bharatworld.org',
      contact: {
        email: websiteSettings.contactEmail,
        phone: websiteSettings.contactPhone,
        address: websiteSettings.contactAddress
      },
      social: {
        facebook: websiteSettings.facebookUrl,
        twitter: websiteSettings.twitterUrl,
        instagram: websiteSettings.instagramUrl,
        linkedin: websiteSettings.linkedinUrl,
        youtube: websiteSettings.youtubeUrl
      },
      seo: {
        title: seoSettings.metaTitle || websiteSettings.siteTitle,
        description: seoSettings.metaDescription || websiteSettings.siteDescription,
        keywords: seoSettings.metaKeywords || [],
        robots: seoSettings.robots || 'index, follow',
        author: seoSettings.metaAuthor || 'Gaugyan World',
        ogImage: seoSettings.ogImage || websiteSettings.siteLogo
      },
      appearance: {
        theme: appearanceSettings.theme || 'light',
        primaryColor: appearanceSettings.primaryColor || '#3B82F6',
        secondaryColor: appearanceSettings.secondaryColor || '#10B981',
        fontFamily: appearanceSettings.fontFamily || 'Inter, sans-serif',
        customCss: appearanceSettings.customCss
      },
      footer: {
        copyrightText: websiteSettings.copyrightText || '© 2024 Gaugyan World. All rights reserved.',
        showLinks: websiteSettings.showFooterLinks !== false,
        links: websiteSettings.footerLinks || []
      }
    };
  }

  /**
   * Get e-commerce settings
   * @returns {Promise<Object>} E-commerce settings
   */
  async getEcommerceSettings() {
    const ecommerceSettings = await this.get('ecommerce');
    const paymentSettings = await this.get('payment');
    const shippingSettings = await this.get('shipping');

    return {
      enabled: ecommerceSettings.enabled !== false,
      currency: ecommerceSettings.currency || 'INR',
      currencySymbol: ecommerceSettings.currencySymbol || '₹',
      taxSettings: {
        enabled: ecommerceSettings.taxEnabled !== false,
        rate: ecommerceSettings.taxRate || 0,
        inclusive: ecommerceSettings.taxInclusive || false
      },
      inventory: {
        trackStock: ecommerceSettings.trackInventory !== false,
        lowStockThreshold: ecommerceSettings.lowStockThreshold || 5,
        allowOutOfStockPurchases: ecommerceSettings.allowOutOfStockPurchases || false
      },
      checkout: {
        guestCheckout: ecommerceSettings.guestCheckout !== false,
        minOrderAmount: ecommerceSettings.minOrderAmount || 0,
        maxOrderAmount: ecommerceSettings.maxOrderAmount || 0
      },
      payment: {
        methods: paymentSettings.enabledMethods || ['cod', 'online'],
        codEnabled: paymentSettings.codEnabled !== false,
        onlinePaymentEnabled: paymentSettings.onlinePaymentEnabled !== false,
        razorpayEnabled: paymentSettings.razorpayEnabled || false,
        stripeEnabled: paymentSettings.stripeEnabled || false,
        paypalEnabled: paymentSettings.paypalEnabled || false
      },
      shipping: {
        enabled: shippingSettings.enabled !== false,
        calculationMethod: shippingSettings.calculationMethod || 'per_item',
        freeShippingEnabled: shippingSettings.freeShippingEnabled !== false,
        freeShippingThreshold: shippingSettings.freeShippingThreshold || 0,
        defaultShippingZone: shippingSettings.defaultZone || 'domestic'
      },
      order: {
        prefix: ecommerceSettings.orderPrefix || 'ORD',
        numberingSequence: ecommerceSettings.orderNumbering || 'sequential',
        statuses: ecommerceSettings.allowedOrderStatuses || ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
      }
    };
  }

  /**
   * Get LMS settings
   * @returns {Promise<Object>} LMS settings
   */
  async getLMSSettings() {
    const lmsSettings = await this.get('lms');
    const courseSettings = await this.get('courses');
    const certificateSettings = await this.get('certificates');

    return {
      enabled: lmsSettings.enabled !== false,
      course: {
        creationEnabled: courseSettings.creationEnabled !== false,
        approvalRequired: courseSettings.approvalRequired !== false,
        maxStudentsPerCourse: courseSettings.maxStudents || 1000,
        defaultDuration: courseSettings.defaultDuration || 30, // days
        certificateGeneration: courseSettings.certificatesEnabled !== false
      },
      enrollment: {
        selfEnrollment: lmsSettings.selfEnrollment !== false,
        prerequisitesRequired: lmsSettings.prerequisitesRequired !== false,
        enrollmentApproval: lmsSettings.enrollmentApproval !== false
      },
      progress: {
        trackingEnabled: lmsSettings.progressTracking !== false,
        completionPercentage: lmsSettings.completionPercentage || 100,
        progressUpdateFrequency: lmsSettings.progressUpdateFrequency || 30 // seconds
      },
      certificate: {
        enabled: certificateSettings.enabled !== false,
        template: certificateSettings.template || 'default',
        verification: certificateSettings.verificationEnabled !== false,
        autoIssue: certificateSettings.autoIssue !== false
      },
      assessment: {
        quizRetakes: lmsSettings.quizRetakes || 3,
        assignmentGrading: lmsSettings.assignmentGrading !== false,
        peerReviewEnabled: lmsSettings.peerReviewEnabled !== false
      }
    };
  }

  /**
   * Get affiliate settings
   * @returns {Promise<Object>} Affiliate settings
   */
  async getAffiliateSettings() {
    const affiliateSettings = await this.get('affiliate');

    return {
      enabled: affiliateSettings.enabled !== false,
      commission: {
        rate: affiliateSettings.defaultCommissionRate || 10, // percentage
        type: affiliateSettings.commissionType || 'percentage',
        minimumPayout: affiliateSettings.minimumPayout || 100,
        cookieDuration: affiliateSettings.cookieDuration || 30, // days
        paymentCycle: affiliateSettings.paymentCycle || 'monthly'
      },
      approval: {
        required: affiliateSettings.approvalRequired !== false,
        threshold: affiliateSettings.approvalThreshold || 0 // minimum clicks/leads
      },
      tracking: {
        utmTracking: affiliateSettings.utmTracking !== false,
        pixelTracking: affiliateSettings.pixelTracking !== false,
        conversionWindow: affiliateSettings.conversionWindow || 30 // days
      },
      restrictions: {
        countries: affiliateSettings.restrictedCountries || [],
        products: affiliateSettings.restrictedProducts || [],
        minimumOrder: affiliateSettings.minimumOrderAmount || 0
      }
    };
  }

  /**
   * Get all settings
   * @returns {Promise<Object>} All settings
   */
  async getAll() {
    return {
      app: await this.getAppSettings(),
      website: await this.getWebsiteSettings(),
      ecommerce: await this.getEcommerceSettings(),
      lms: await this.getLMSSettings(),
      affiliate: await this.getAffiliateSettings()
    };
  }

  /**
   * Merge settings with environment taking precedence
   * @param {Object} dbSettings - Database settings
   * @param {Object} envSettings - Environment settings
   * @returns {Object} Merged settings
   */
  mergeSettings(dbSettings, envSettings) {
    if (!dbSettings) dbSettings = {};
    if (!envSettings) envSettings = {};

    // Environment settings take precedence over database settings
    const merged = { ...dbSettings };

    for (const [key, value] of Object.entries(envSettings)) {
      // Only override if environment value is not null/undefined
      if (value !== null && value !== undefined) {
        merged[key] = value;
      }
    }

    return merged;
  }

  /**
   * Get settings with sensitive values masked
   * @param {string} category - Settings category
   * @returns {Promise<Object>} Masked settings object
   */
  async getMasked(category) {
    const settings = await this.get(category);
    // Use dynamic import to avoid circular dependencies if any
    const encryptionService = require('../../../services/encryptionService');
    const sensitiveKeys = [
      'smtpPassword', 'password', 'secret', 'key', 'apiKey', 'apiSecret',
      'token', 'accessToken', 'refreshToken', 'clientId', 'clientSecret'
    ];

    const masked = { ...settings };
    Object.keys(masked).forEach(key => {
      const lowerKey = key.toLowerCase();
      const isSensitive = sensitiveKeys.some(s => lowerKey.includes(s.toLowerCase()));
      
      if (isSensitive && masked[key] && typeof masked[key] === 'string') {
        masked[key] = encryptionService.mask(masked[key]);
      }
    });

    return masked;
  }
}

module.exports = SettingsManager;