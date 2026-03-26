const { ShippingRule } = require('./ShippingRule');
const { Order } = require('./Order');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all shipping rules
// @route   GET /api/admin/shipping/rules
// @access  Private/Admin
exports.getAllRules = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.zone) {
        where.zone = req.query.zone;
    }
    if (req.query.method) {
        where.shippingMethod = req.query.method;
    }

    const { count, rows } = await ShippingRule.findAndCountAll({
        where,
        limit,
        offset,
        order: [['zone', 'ASC']]
    });

    res.status(200).json({
        success: true,
        count: count,
        pagination: {
            total: count,
            page,
            pages: Math.ceil(count / limit)
        },
        data: rows
    });
});

// @desc    Get shipping rule by ID
// @route   GET /api/admin/shipping/rules/:id
// @access  Private/Admin
exports.getRuleById = asyncHandler(async (req, res, next) => {
    const rule = await ShippingRule.findByPk(req.params.id);

    if (!rule) {
        return next(new ErrorResponse(`Shipping rule not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: rule
    });
});

// @desc    Create shipping rule
// @route   POST /api/admin/shipping/rules
// @access  Private/Admin
exports.createRule = asyncHandler(async (req, res) => {
    const { zone, shippingMethod, minOrderAmount, cost, estimatedDays, isActive } = req.body;

    const rule = await ShippingRule.create({
        zone,
        shippingMethod,
        minOrderAmount,
        cost,
        estimatedDays,
        isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
        success: true,
        data: rule
    });
});

// @desc    Update shipping rule
// @route   PUT /api/admin/shipping/rules/:id
// @access  Private/Admin
exports.updateRule = asyncHandler(async (req, res, next) => {
    const rule = await ShippingRule.findByPk(req.params.id);

    if (!rule) {
        return next(new ErrorResponse(`Shipping rule not found with id of ${req.params.id}`, 404));
    }

    await rule.update(req.body);

    res.status(200).json({
        success: true,
        data: rule
    });
});

// @desc    Delete shipping rule
// @route   DELETE /api/admin/shipping/rules/:id
// @access  Private/Admin
exports.deleteRule = asyncHandler(async (req, res, next) => {
    const rule = await ShippingRule.findByPk(req.params.id);

    if (!rule) {
        return next(new ErrorResponse(`Shipping rule not found with id of ${req.params.id}`, 404));
    }

    await rule.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Get all shipping carriers
// @route   GET /api/admin/shipping/carriers
// @access  Private/Admin
exports.getAllCarriers = asyncHandler(async (req, res) => {
    // In a real implementation, this would fetch from a carrier configuration table
    // For now, returning mock data
    const carriers = [
        { id: 1, name: 'Delhivery', enabled: true, apiKey: '***masked***', trackingUrl: 'https://track.delhivery.com' },
        { id: 2, name: 'Bluedart', enabled: true, apiKey: '***masked***', trackingUrl: 'https://track.bluedart.com' },
        { id: 3, name: 'DTDC', enabled: false, apiKey: '***masked***', trackingUrl: 'https://track.dtdc.com' },
        { id: 4, name: 'Professional', enabled: true, apiKey: '***masked***', trackingUrl: 'https://track.professional.net' },
        { id: 5, name: 'First Flight', enabled: true, apiKey: '***masked***', trackingUrl: 'https://track.firstflight.net' }
    ];

    res.status(200).json({
        success: true,
        data: carriers
    });
});

// @desc    Update carrier settings
// @route   PUT /api/admin/shipping/carriers/:id
// @access  Private/Admin
exports.updateCarrier = asyncHandler(async (req, res, next) => {
    const { enabled, apiKey } = req.body;
    
    // In a real implementation, this would update a carrier configuration table
    // For now, returning mock response
    const carrier = {
        id: req.params.id,
        name: `Carrier ${req.params.id}`,
        enabled: enabled !== undefined ? enabled : true,
        apiKey: apiKey || '***masked***'
    };

    res.status(200).json({
        success: true,
        data: carrier
    });
});

// @desc    Get shipping orders
// @route   GET /api/admin/shipping/orders
// @access  Private/Admin
exports.getShippingOrders = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.shipmentStatus = req.query.status;
    }

    const { count, rows } = await Order.findAndCountAll({
        where,
        limit,
        offset,
        order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
        success: true,
        count: count,
        pagination: {
            total: count,
            page,
            pages: Math.ceil(count / limit)
        },
        data: rows
    });
});

// @desc    Update tracking information
// @route   PUT /api/admin/shipping/orders/:id/tracking
// @access  Private/Admin
exports.updateTracking = asyncHandler(async (req, res, next) => {
    const { trackingNumber, carrier, shippedDate } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order) {
        return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    await order.update({
        trackingNumber,
        carrier,
        shippedDate: shippedDate || new Date(),
        shipmentStatus: 'shipped'
    });

    res.status(200).json({
        success: true,
        data: order
    });
});