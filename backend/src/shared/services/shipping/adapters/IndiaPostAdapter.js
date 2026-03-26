// src/shared/services/shipping/adapters/IndiaPostAdapter.js
const axios = require('axios');
const ShippingAdapter = require('../ShippingAdapter');

class IndiaPostAdapter extends ShippingAdapter {
  constructor(config) {
    super(config);
    this.apiBase = config.apiBase || 'https://api.indiapost.gov.in';
    this.username = config.username;
    this.password = config.password;
    this.customerCode = config.customerCode;
    this.headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  /**
   * Calculate shipping rates using India Post API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Array>} Array of shipping options with rates
   */
  async calculateRates(shipmentData) {
    try {
      // India Post typically provides rates based on weight and destination
      const response = await axios.post(`${this.apiBase}/e-commerce/v1/rates`, {
        customer_code: this.customerCode,
        origin_pincode: shipmentData.pickupPincode,
        dest_pincode: shipmentData.deliveryPincode,
        weight: shipmentData.weight,
        length: shipmentData.length || 0,
        breadth: shipmentData.breadth || 0,
        height: shipmentData.height || 0,
        article_type: shipmentData.articleType || 'parcel', // parcel, document, etc.
        cod: shipmentData.cod || false,
        declared_value: shipmentData.declaredValue || 0,
        insurance_required: shipmentData.insuranceRequired || false
      }, {
        headers: this.headers,
        auth: {
          username: this.username,
          password: this.password
        }
      });

      // Transform India Post response to standard format
      return response.data.rates.map(rate => ({
        id: rate.service_code,
        name: rate.service_name,
        service: rate.service_type,
        rate: parseFloat(rate.rate),
        estimatedDays: rate.delivery_days,
        provider: 'IndiaPost',
        additionalCharges: rate.additional_charges || 0,
        fuelSurcharge: rate.fuel_surcharge || 0,
        tax: rate.tax || 0
      }));
    } catch (error) {
      throw new Error(`India Post rate calculation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a shipping label using India Post API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Shipping label details
   */
  async createLabel(shipmentData) {
    try {
      const response = await axios.post(`${this.apiBase}/e-commerce/v1/shipment`, {
        customer_code: this.customerCode,
        service_code: shipmentData.serviceCode || 'REG',
        article_type: shipmentData.articleType || 'parcel',
        weight: shipmentData.weight,
        length: shipmentData.length || 0,
        breadth: shipmentData.breadth || 0,
        height: shipmentData.height || 0,
        cod: shipmentData.cod || false,
        cod_amount: shipmentData.codAmount || 0,
        insurance_required: shipmentData.insuranceRequired || false,
        declared_value: shipmentData.declaredValue || 0,
        ddo_name: shipmentData.ddoName || '',
        ddo_number: shipmentData.ddoNumber || '',
        sender_details: {
          name: shipmentData.senderName,
          address: shipmentData.senderAddress,
          city: shipmentData.senderCity,
          state: shipmentData.senderState,
          pincode: shipmentData.senderPincode,
          country: shipmentData.senderCountry || 'India',
          phone: shipmentData.senderPhone,
          email: shipmentData.senderEmail
        },
        receiver_details: {
          name: shipmentData.receiverName,
          address: shipmentData.receiverAddress,
          city: shipmentData.receiverCity,
          state: shipmentData.receiverState,
          pincode: shipmentData.receiverPincode,
          country: shipmentData.receiverCountry || 'India',
          phone: shipmentData.receiverPhone,
          email: shipmentData.receiverEmail
        },
        articles: [
          {
            description: shipmentData.description || 'General goods',
            quantity: shipmentData.quantity || 1,
            weight: shipmentData.weight,
            value: shipmentData.itemValue || 0,
            category: shipmentData.itemCategory || 'general'
          }
        ],
        reference_details: {
          order_id: shipmentData.orderId,
          customer_reference: shipmentData.customerReference || shipmentData.orderId
        }
      }, {
        headers: this.headers,
        auth: {
          username: this.username,
          password: this.password
        }
      });

      return {
        trackingNumber: response.data.tracking_number,
        labelUrl: response.data.label_url,
        invoiceUrl: response.data.invoice_url,
        provider: 'IndiaPost',
        status: response.data.status,
        estimatedDelivery: response.data.estimated_delivery,
        charges: response.data.charges,
        serviceType: response.data.service_type
      };
    } catch (error) {
      throw new Error(`India Post label creation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Track a shipment using India Post API
   * @param {string} trackingNumber - Tracking number
   * @returns {Promise<Object>} Tracking information
   */
  async trackShipment(trackingNumber) {
    try {
      const response = await axios.get(`${this.apiBase}/e-commerce/v1/tracking/${trackingNumber}`, {
        headers: this.headers,
        auth: {
          username: this.username,
          password: this.password
        }
      });

      return {
        trackingNumber: trackingNumber,
        provider: 'IndiaPost',
        status: response.data.status,
        statusText: response.data.status_description,
        currentLocation: response.data.current_location,
        currentStatus: response.data.current_status,
        history: response.data.events.map(event => ({
          date: event.date,
          time: event.time,
          status: event.status,
          location: event.location,
          description: event.description
        })),
        estimatedDelivery: response.data.estimated_delivery_date,
        origin: response.data.origin,
        destination: response.data.destination
      };
    } catch (error) {
      throw new Error(`India Post tracking failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Cancel a shipment using India Post API
   * @param {string} trackingNumber - Tracking number to cancel
   * @returns {Promise<boolean>} Success status
   */
  async cancelShipment(trackingNumber) {
    try {
      const response = await axios.post(`${this.apiBase}/e-commerce/v1/cancel`, {
        tracking_number: trackingNumber,
        reason: 'customer_request' // or other valid reasons
      }, {
        headers: this.headers,
        auth: {
          username: this.username,
          password: this.password
        }
      });

      return response.data.success;
    } catch (error) {
      throw new Error(`India Post cancellation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get shipping provider name
   * @returns {string} Provider name
   */
  getProviderName() {
    return 'IndiaPost';
  }
}

module.exports = IndiaPostAdapter;