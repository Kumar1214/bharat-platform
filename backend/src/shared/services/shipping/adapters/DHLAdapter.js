// src/shared/services/shipping/adapters/DHLAdapter.js
const axios = require('axios');
const ShippingAdapter = require('../ShippingAdapter');

class DHLAdapter extends ShippingAdapter {
  constructor(config) {
    super(config);
    this.apiBase = config.apiBase || 'https://api.dhl.com';
    this.key = config.key;
    this.headers = {
      'Content-Type': 'application/json',
      'DHL-API-Key': this.key
    };
  }

  /**
   * Calculate shipping rates using DHL API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Array>} Array of shipping options with rates
   */
  async calculateRates(shipmentData) {
    try {
      const response = await axios.post(`${this.apiBase}/shipment-planning/v1/rate`, {
        customerDetails: {
          shipperDetails: {
            postalAddress: {
              city: shipmentData.pickupCity,
              countryCode: shipmentData.pickupCountry || 'IN',
              postalCode: shipmentData.pickupPincode,
              countryCodeOfResidence: shipmentData.pickupCountry || 'IN'
            }
          },
          receiverDetails: {
            postalAddress: {
              city: shipmentData.deliveryCity,
              countryCode: shipmentData.deliveryCountry || 'IN',
              postalCode: shipmentData.deliveryPincode,
              countryCodeOfResidence: shipmentData.deliveryCountry || 'IN'
            }
          }
        },
        accounts: [
          {
            typeCode: 'shipper',
            number: shipmentData.accountNumber
          }
        ],
        productCode: shipmentData.productCode || 'express',
        date: shipmentData.shipmentDate || new Date().toISOString().split('T')[0],
        pieces: [
          {
            weight: {
              value: shipmentData.weight,
              unitOfMeasurement: shipmentData.weightUnit || 'KG'
            },
            dimensions: {
              length: shipmentData.length || 0,
              width: shipmentData.breadth || 0,
              height: shipmentData.height || 0,
              unitOfMeasurement: shipmentData.dimensionUnit || 'CM'
            }
          }
        ],
        monetaryAmount: [
          {
            typeCode: 'declaredValue',
            value: shipmentData.declaredValue || 0,
            currencyCode: shipmentData.currency || 'INR'
          }
        ]
      }, {
        headers: this.headers
      });

      // Transform DHL response to standard format
      return response.data.products.map(product => ({
        id: product.productCode,
        name: product.productName,
        service: product.serviceCode,
        rate: parseFloat(product.totalPrice),
        estimatedDays: product.deliveryTime,
        provider: 'DHL',
        currency: product.currencyCode,
        cutoffTime: product.cutoffTime
      }));
    } catch (error) {
      throw new Error(`DHL rate calculation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a shipping label using DHL API
   * @param {Object} shipmentData - Shipment details
   * @returns {Promise<Object>} Shipping label details
   */
  async createLabel(shipmentData) {
    try {
      const response = await axios.post(`${this.apiBase}/shipment/v1/shipping`, {
        shipmentDetails: {
          productCode: shipmentData.productCode || 'express',
          accountNumber: shipmentData.accountNumber,
          internationalShipment: shipmentData.isInternational || false,
          returnShipment: shipmentData.isReturn || false,
          useOwnReference: true,
          reference: shipmentData.orderId,
          plannedShippingDateAndTime: shipmentData.plannedShippingDate || new Date().toISOString(),
          customsValue: shipmentData.customsValue || 0,
          customsCurrencyCode: shipmentData.customsCurrency || 'INR',
          shipmentNotification: {
            email: shipmentData.customerEmail,
            languageCode: shipmentData.languageCode || 'en'
          }
        },
        accounts: [
          {
            typeCode: 'shipper',
            number: shipmentData.accountNumber
          }
        ],
        customerDetails: {
          shipperDetails: {
            postalAddress: {
              cityName: shipmentData.pickupCity,
              countryName: shipmentData.pickupCountry || 'India',
              countryCode: shipmentData.pickupCountryCode || 'IN',
              postalCode: shipmentData.pickupPincode,
              addressLine1: shipmentData.pickupAddress,
              addressLine2: shipmentData.pickupAddress2 || '',
              addressLine3: shipmentData.pickupAddress3 || '',
              name: shipmentData.senderName,
              email: shipmentData.senderEmail,
              mobileNumber: shipmentData.senderPhone
            }
          },
          receiverDetails: {
            postalAddress: {
              cityName: shipmentData.deliveryCity,
              countryName: shipmentData.deliveryCountry || 'India',
              countryCode: shipmentData.deliveryCountryCode || 'IN',
              postalCode: shipmentData.deliveryPincode,
              addressLine1: shipmentData.deliveryAddress,
              addressLine2: shipmentData.deliveryAddress2 || '',
              addressLine3: shipmentData.deliveryAddress3 || '',
              name: shipmentData.receiverName,
              email: shipmentData.customerEmail,
              mobileNumber: shipmentData.customerPhone
            }
          }
        },
        packages: [
          {
            weight: {
              value: shipmentData.weight,
              unitOfMeasurement: shipmentData.weightUnit || 'KG'
            },
            dimensions: {
              length: shipmentData.length || 0,
              width: shipmentData.breadth || 0,
              height: shipmentData.height || 0,
              unitOfMeasurement: shipmentData.dimensionUnit || 'CM'
            },
            customerReferences: [
              {
                typeCode: 'customerReference',
                value: shipmentData.packageReference || shipmentData.orderId
              }
            ]
          }
        ]
      }, {
        headers: this.headers
      });

      return {
        trackingNumber: response.data.shipmentTrackingNumber,
        labelUrl: response.data.shipmentDocuments[0]?.url,
        provider: 'DHL',
        status: response.data.status,
        estimatedDelivery: response.data.estimatedDeliveryDate,
        charges: response.data.charges
      };
    } catch (error) {
      throw new Error(`DHL label creation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Track a shipment using DHL API
   * @param {string} trackingNumber - Tracking number
   * @returns {Promise<Object>} Tracking information
   */
  async trackShipment(trackingNumber) {
    try {
      const response = await axios.get(`${this.apiBase}/track/shipments/${trackingNumber}`, {
        headers: this.headers
      });

      return {
        trackingNumber: trackingNumber,
        provider: 'DHL',
        status: response.data.shipments[0].status.code,
        statusText: response.data.shipments[0].status.description,
        currentLocation: response.data.shipments[0].events[0]?.location,
        currentStatus: response.data.shipments[0].events[0]?.status,
        history: response.data.shipments[0].events.map(event => ({
          date: event.timestamp,
          status: event.status.code,
          location: event.location,
          description: event.description
        })),
        estimatedDelivery: response.data.shipments[0].estimatedDeliveryDate
      };
    } catch (error) {
      throw new Error(`DHL tracking failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Cancel a shipment using DHL API
   * @param {string} trackingNumber - Tracking number to cancel
   * @returns {Promise<boolean>} Success status
   */
  async cancelShipment(trackingNumber) {
    try {
      const response = await axios.delete(`${this.apiBase}/shipment/v1/shipping/${trackingNumber}`, {
        headers: this.headers
      });

      return response.status === 200;
    } catch (error) {
      throw new Error(`DHL cancellation failed: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get shipping provider name
   * @returns {string} Provider name
   */
  getProviderName() {
    return 'DHL';
  }
}

module.exports = DHLAdapter;