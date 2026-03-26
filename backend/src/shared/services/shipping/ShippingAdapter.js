// src/shared/services/shipping/ShippingAdapter.js
class ShippingAdapter {
  /**
   * Constructor for the shipping adapter
   * @param {Object} config - Configuration for the shipping provider
   */
  constructor(config) {
    this.config = config;
    this.validateConfig();
  }

  /**
   * Validate the configuration
   */
  validateConfig() {
    if (!this.config) {
      throw new Error('Shipping adapter configuration is required');
    }
  }

  /**
   * Calculate shipping rates
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Array>} Array of shipping options with rates
   */
  async calculateRates(shipmentData) {
    throw new Error('calculateRates method must be implemented');
  }

  /**
   * Create a shipping label
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Shipping label details
   */
  async createLabel(shipmentData) {
    throw new Error('createLabel method must be implemented');
  }

  /**
   * Track a shipment
   * @param {string} trackingNumber - Tracking number
   * @returns {Promise<Object>} Tracking information
   */
  async trackShipment(trackingNumber) {
    throw new Error('trackShipment method must be implemented');
  }

  /**
   * Cancel a shipment
   * @param {string} trackingNumber - Tracking number to cancel
   * @returns {Promise<boolean>} Success status
   */
  async cancelShipment(trackingNumber) {
    throw new Error('cancelShipment method must be implemented');
  }

  /**
   * Get shipping provider name
   * @returns {string} Provider name
   */
  getProviderName() {
    throw new Error('getProviderName method must be implemented');
  }
}

module.exports = ShippingAdapter;