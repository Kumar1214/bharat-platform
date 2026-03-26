// src/shared/services/shipping/adapters/ShipRocketAdapter.js
const axios = require('axios');
const ShippingAdapter = require('../ShippingAdapter');

class ShipRocketAdapter extends ShippingAdapter {
  constructor(config) {
    super(config);
    this.apiBase = config.apiBase || 'https://apiv2.shiprocket.in/v1';
    this.token = config.token;
    this.headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`
    };
  }

  /**
   * Calculate shipping rates using ShipRocket API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Array>} Array of shipping options with rates
   */
  async calculateRates(shipmentData) {
    try {
      const response = await axios.post(`${this.apiBase}/courier/calculate`, {
        pickup_postcode: shipmentData.pickupPincode,
        delivery_postcode: shipmentData.deliveryPincode,
        weight: shipmentData.weight,
        length: shipmentData.length,
        breadth: shipmentData.breadth,
        height: shipmentData.height,
        cod: shipmentData.cod || false,
        declared_value: shipmentData.declaredValue || 0
      }, {
        headers: this.headers
      });

      // Transform ShipRocket response to standard format
      return response.data.data.map(rate => ({
        id: rate.courier_id,
        name: rate.courier_name,
        service: rate.service_name,
        rate: parseFloat(rate.rate),
        estimatedDays: rate.etd,
        provider: 'ShipRocket',
        trackingUrl: rate.tracking_url || null
      }));
    } catch (error) {
      throw new Error(`ShipRocket rate calculation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a shipping label using ShipRocket API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Shipping label details
   */
  async createLabel(shipmentData) {
    try {
      const response = await axios.post(`${this.apiBase}/courier/generate/tp`, {
        order_id: shipmentData.orderId,
        channel_id: shipmentData.channelId,
        pickup_location: shipmentData.pickupLocation,
        billing_customer_name: shipmentData.customerName,
        billing_last_name: shipmentData.customerLastName || '',
        billing_address: shipmentData.customerAddress,
        billing_city: shipmentData.customerCity,
        billing_pincode: shipmentData.customerPincode,
        billing_state: shipmentData.customerState,
        billing_country: shipmentData.customerCountry || 'India',
        billing_email: shipmentData.customerEmail,
        billing_phone: shipmentData.customerPhone,
        shipping_is_billing: true,
        order_date: new Date().toISOString(),
        payment_method: shipmentData.paymentMethod || 'Prepaid',
        sub_total: shipmentData.subTotal,
        tax: shipmentData.tax,
        discount: shipmentData.discount,
        shipping_charges: shipmentData.shippingCharges,
        total: shipmentData.total,
        cod_charges: shipmentData.codCharges || 0,
        weight: shipmentData.weight,
        packages: [
          {
            name: shipmentData.packageName || 'Package',
            sku: shipmentData.sku || '',
            units: shipmentData.units || 1,
            selling_price: shipmentData.sellingPrice || 0,
            description: shipmentData.description || '',
            weight: shipmentData.weight,
            dimensions: {
              length: shipmentData.length || 0,
              width: shipmentData.breadth || 0,
              height: shipmentData.height || 0
            }
          }
        ]
      }, {
        headers: this.headers
      });

      return {
        trackingNumber: response.data.data.awb_code,
        labelUrl: response.data.data.label_url,
        invoiceUrl: response.data.data.invoice_url,
        provider: 'ShipRocket',
        status: response.data.data.status,
        estimatedDelivery: response.data.data.etd
      };
    } catch (error) {
      throw new Error(`ShipRocket label creation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Track a shipment using ShipRocket API
   * @param {string} trackingNumber - Tracking number
   * @returns {Promise<Object>} Tracking information
   */
  async trackShipment(trackingNumber) {
    try {
      const response = await axios.get(`${this.apiBase}/courier/track/awb/${trackingNumber}`, {
        headers: this.headers
      });

      return {
        trackingNumber: trackingNumber,
        provider: 'ShipRocket',
        status: response.data.status,
        statusText: response.data.statusText,
        currentLocation: response.data.data.current_location,
        currentStatus: response.data.data.current_status,
        history: response.data.data.track_history.map(history => ({
          date: history.date,
          time: history.time,
          status: history.status,
          location: history.location,
          activity: history.activity
        }))
      };
    } catch (error) {
      throw new Error(`ShipRocket tracking failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Cancel a shipment using ShipRocket API
   * @param {string} trackingNumber - Tracking number to cancel
   * @returns {Promise<boolean>} Success status
   */
  async cancelShipment(trackingNumber) {
    try {
      const response = await axios.post(`${this.apiBase}/courier/cancel/awb`, {
        awb_code: trackingNumber
      }, {
        headers: this.headers
      });

      return response.data.success;
    } catch (error) {
      throw new Error(`ShipRocket cancellation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get shipping provider name
   * @returns {string} Provider name
   */
  getProviderName() {
    return 'ShipRocket';
  }
}

module.exports = ShipRocketAdapter;