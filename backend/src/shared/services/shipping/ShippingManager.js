// src/shared/services/shipping/ShippingManager.js
const ShipRocketAdapter = require('./adapters/ShipRocketAdapter');
const DHLAdapter = require('./adapters/DHLAdapter');
const IndiaPostAdapter = require('./adapters/IndiaPostAdapter');

class ShippingManager {
  constructor() {
    this.adapters = new Map();
    this.defaultAdapter = null;
  }

  /**
   * Initialize shipping adapters from database settings
   */
  async initialize() {
    try {
      const settingsManager = require('../settings/SettingsManager');
      const integrations = await settingsManager.get('integrations');

      if (integrations?.shiprocketEnabled && integrations?.shiprocketEmail) {
        // Get token from ShipRocket API using email/password
        const axios = require('axios');
        try {
          const tokenRes = await axios.post('https://apiv2.shiprocket.in/v1/external/auth/login', {
            email: integrations.shiprocketEmail,
            password: integrations.shiprocketPassword
          });
          const token = tokenRes.data.token || integrations.shiprocketToken;
          this.registerAdapter('shiprocket', new ShipRocketAdapter({ token, apiBase: 'https://apiv2.shiprocket.in/v1' }));
          logger.info('✅ ShipRocket adapter initialized from DB');
        } catch (e) {
          logger.warn('⚠️ ShipRocket auth failed: ' + e.message);
        }
      }

      if (integrations?.dhlEnabled && integrations?.dhlApiKey) {
        this.registerAdapter('dhl', new DHLAdapter({
          apiKey: integrations.dhlApiKey,
          apiSecret: integrations.dhlApiSecret,
          accountNumber: integrations.dhlAccountNumber
        }));
        logger.info('✅ DHL adapter initialized from DB');
      }
    } catch (error) {
      logger.error('ShippingManager.initialize error: ' + error.message);
    }
  }

  /**
   * Register a shipping adapter
   * @param {string} name - Name of the adapter
   * @param {ShippingAdapter} adapter - The adapter instance
   * @param {boolean} isDefault - Whether this should be the default adapter
   */
  registerAdapter(name, adapter, isDefault = false) {
    this.adapters.set(name, adapter);
    if (isDefault) {
      this.defaultAdapter = name;
    }
  }

  /**
   * Get a registered adapter by name
   * @param {string} name - Name of the adapter
   * @returns {ShippingAdapter} The adapter instance
   */
  getAdapter(name) {
    const adapter = this.adapters.get(name);
    if (!adapter) {
      throw new Error(`Shipping adapter '${name}' not found`);
    }
    return adapter;
  }

  /**
   * Get the default adapter
   * @returns {ShippingAdapter} The default adapter instance
   */
  getDefaultAdapter() {
    if (!this.defaultAdapter) {
      throw new Error('No default shipping adapter configured');
    }
    return this.getAdapter(this.defaultAdapter);
  }

  /**
   * Calculate rates using multiple providers and return the best options
   * @param {Object} shipmentData - Shipment details
   * @param {Array} providers - Array of provider names to use (optional, defaults to all)
   * @returns {Promise<Array>} Array of shipping options with rates from all providers
   */
  async calculateMultiProviderRates(shipmentData, providers = null) {
    const selectedProviders = providers || Array.from(this.adapters.keys());
    const results = [];

    // Run all calculations in parallel for better performance
    const promises = selectedProviders.map(providerName => {
      return this.calculateProviderRates(providerName, shipmentData)
        .then(rates => ({ provider: providerName, rates, error: null }))
        .catch(error => ({ provider: providerName, rates: [], error: error.message }));
    });

    const providerResults = await Promise.all(promises);

    // Combine results from all providers
    for (const result of providerResults) {
      if (result.error) {
        console.error(`Error calculating rates for ${result.provider}: ${result.error}`);
        continue;
      }

      for (const rate of result.rates) {
        results.push({
          ...rate,
          provider: result.provider
        });
      }
    }

    // Sort by rate (lowest first) as default sorting
    return results.sort((a, b) => a.rate - b.rate);
  }

  /**
   * Calculate rates using a specific provider
   * @param {string} providerName - Name of the provider
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Array>} Array of shipping options with rates
   */
  async calculateProviderRates(providerName, shipmentData) {
    const adapter = this.getAdapter(providerName);
    return await adapter.calculateRates(shipmentData);
  }

  /**
   * Create a shipping label using a specific provider
   * @param {string} providerName - Name of the provider
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Shipping label details
   */
  async createLabel(providerName, shipmentData) {
    const adapter = this.getAdapter(providerName);
    return await adapter.createLabel(shipmentData);
  }

  /**
   * Track a shipment using a specific provider
   * @param {string} providerName - Name of the provider
   * @param {string} trackingNumber - Tracking number
   * @returns {Promise<Object>} Tracking information
   */
  async trackShipment(providerName, trackingNumber) {
    const adapter = this.getAdapter(providerName);
    return await adapter.trackShipment(trackingNumber);
  }

  /**
   * Cancel a shipment using a specific provider
   * @param {string} providerName - Name of the provider
   * @param {string} trackingNumber - Tracking number to cancel
   * @returns {Promise<boolean>} Success status
   */
  async cancelShipment(providerName, trackingNumber) {
    const adapter = this.getAdapter(providerName);
    return await adapter.cancelShipment(trackingNumber);
  }

  /**
   * Get available providers
   * @returns {Array<string>} Array of available provider names
   */
  getAvailableProviders() {
    return Array.from(this.adapters.keys());
  }

  /**
   * Compare rates across providers
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Comparison of rates across providers
   */
  async compareRates(shipmentData) {
    const allRates = await this.calculateMultiProviderRates(shipmentData);

    // Group by service type to compare same services across providers
    const groupedRates = {};

    for (const rate of allRates) {
      const serviceKey = `${rate.name}-${rate.service}`.toLowerCase();
      if (!groupedRates[serviceKey]) {
        groupedRates[serviceKey] = [];
      }
      groupedRates[serviceKey].push(rate);
    }

    // Find best rate for each service type
    const bestRates = {};
    for (const [serviceKey, rates] of Object.entries(groupedRates)) {
      bestRates[serviceKey] = rates.reduce((prev, current) =>
        prev.rate < current.rate ? prev : current
      );
    }

    return {
      allRates,
      groupedRates,
      bestRates,
      cheapestOption: allRates.length > 0 ? allRates[0] : null,
      fastestOption: allRates.length > 0 ?
        allRates.reduce((prev, current) =>
          (current.estimatedDays || Infinity) < (prev.estimatedDays || Infinity) ? current : prev
        ) : null
    };
  }

  /**
   * Initialize default adapters with configuration
   * @param {Object} config - Configuration object with adapter settings
   */
  initializeAdapters(config) {
    // Initialize ShipRocket if configured
    if (config.shiprocket) {
      const shipRocketAdapter = new ShipRocketAdapter(config.shiprocket);
      this.registerAdapter('shiprocket', shipRocketAdapter, config.shiprocket.isDefault);
    }

    // Initialize DHL if configured
    if (config.dhl) {
      const dhlAdapter = new DHLAdapter(config.dhl);
      this.registerAdapter('dhl', dhlAdapter, config.dhl.isDefault);
    }

    // Initialize India Post if configured
    if (config.indiapost) {
      const indiaPostAdapter = new IndiaPostAdapter(config.indiapost);
      this.registerAdapter('india-post', indiaPostAdapter, config.indiapost.isDefault);
    }
  }
}

module.exports = ShippingManager;