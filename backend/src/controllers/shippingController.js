const ShippingManager = require('../shared/services/shipping/ShippingManager');
const logger = require('../utils/logger');

// Initialize shipping manager
const shippingManager = new ShippingManager();

// @desc    Calculate shipping rates
// @route   POST /api/shipping/calculate
// @access  Public
exports.calculateShipping = async (req, res, next) => {
  try {
    const { 
      pickupPincode, 
      deliveryPincode, 
      weight, 
      length, 
      breadth, 
      height, 
      value, 
      providers = null 
    } = req.body;

    // Validate required fields
    if (!pickupPincode || !deliveryPincode || !weight) {
      return res.status(400).json({
        success: false,
        message: 'Pickup pincode, delivery pincode, and weight are required'
      });
    }

    const shipmentData = {
      pickupPincode,
      deliveryPincode,
      weight: parseFloat(weight),
      length: parseFloat(length) || 0,
      breadth: parseFloat(breadth) || 0,
      height: parseFloat(height) || 0,
      declaredValue: parseFloat(value) || 0
    };

    // Calculate rates from all providers
    const rates = await shippingManager.calculateMultiProviderRates(shipmentData, providers);

    res.status(200).json({
      success: true,
      data: rates
    });
  } catch (error) {
    logger.error(`Error calculating shipping: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error calculating shipping rates'
    });
  }
};

// @desc    Create shipping label
// @route   POST /api/shipping/label
// @access  Private
exports.createShippingLabel = async (req, res, next) => {
  try {
    const { provider, shipmentData } = req.body;

    if (!provider || !shipmentData) {
      return res.status(400).json({
        success: false,
        message: 'Provider and shipment data are required'
      });
    }

    const label = await shippingManager.createLabel(provider, shipmentData);

    res.status(201).json({
      success: true,
      data: label
    });
  } catch (error) {
    logger.error(`Error creating shipping label: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error creating shipping label'
    });
  }
};

// @desc    Track shipment
// @route   GET /api/shipping/track/:trackingNumber
// @access  Public
exports.trackShipment = async (req, res, next) => {
  try {
    const { trackingNumber } = req.params;
    const { provider } = req.query;

    if (!trackingNumber) {
      return res.status(400).json({
        success: false,
        message: 'Tracking number is required'
      });
    }

    let trackingInfo;
    if (provider) {
      // Track with specific provider
      trackingInfo = await shippingManager.trackShipment(provider, trackingNumber);
    } else {
      // Try to auto-detect provider or use all providers
      const availableProviders = shippingManager.getAvailableProviders();
      for (const prov of availableProviders) {
        try {
          trackingInfo = await shippingManager.trackShipment(prov, trackingNumber);
          break; // Found tracking info
        } catch (error) {
          continue; // Try next provider
        }
      }
    }

    if (!trackingInfo) {
      return res.status(404).json({
        success: false,
        message: 'Tracking information not found'
      });
    }

    res.status(200).json({
      success: true,
      data: trackingInfo
    });
  } catch (error) {
    logger.error(`Error tracking shipment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error tracking shipment'
    });
  }
};

// @desc    Get shipping providers
// @route   GET /api/shipping/providers
// @access  Public
exports.getShippingProviders = async (req, res, next) => {
  try {
    const providers = shippingManager.getAvailableProviders();

    res.status(200).json({
      success: true,
      data: providers
    });
  } catch (error) {
    logger.error(`Error getting shipping providers: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error getting shipping providers'
    });
  }
};

// @desc    Compare shipping rates
// @route   POST /api/shipping/compare
// @access  Public
exports.compareShippingRates = async (req, res, next) => {
  try {
    const { 
      pickupPincode, 
      deliveryPincode, 
      weight, 
      length, 
      breadth, 
      height, 
      value 
    } = req.body;

    // Validate required fields
    if (!pickupPincode || !deliveryPincode || !weight) {
      return res.status(400).json({
        success: false,
        message: 'Pickup pincode, delivery pincode, and weight are required'
      });
    }

    const shipmentData = {
      pickupPincode,
      deliveryPincode,
      weight: parseFloat(weight),
      length: parseFloat(length) || 0,
      breadth: parseFloat(breadth) || 0,
      height: parseFloat(height) || 0,
      declaredValue: parseFloat(value) || 0
    };

    const comparison = await shippingManager.compareRates(shipmentData);

    res.status(200).json({
      success: true,
      data: comparison
    });
  } catch (error) {
    logger.error(`Error comparing shipping rates: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error comparing shipping rates'
    });
  }
};

// @desc    Cancel shipment
// @route   DELETE /api/shipping/cancel/:trackingNumber
// @access  Private
exports.cancelShipment = async (req, res, next) => {
  try {
    const { trackingNumber } = req.params;
    const { provider } = req.body;

    if (!trackingNumber) {
      return res.status(400).json({
        success: false,
        message: 'Tracking number is required'
      });
    }

    if (!provider) {
      return res.status(400).json({
        success: false,
        message: 'Provider is required'
      });
    }

    const success = await shippingManager.cancelShipment(provider, trackingNumber);

    if (success) {
      res.status(200).json({
        success: true,
        message: 'Shipment cancelled successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to cancel shipment'
      });
    }
  } catch (error) {
    logger.error(`Error cancelling shipment: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Error cancelling shipment'
    });
  }
};