const { Payout } = require('./Payout');
const { User } = require('../identity/User');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all payouts
// @route   GET /api/admin/payouts
// @access  Private/Admin
exports.getAllPayouts = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.status = req.query.status;
    }
    if (req.query.vendorId) {
        where.vendorId = req.query.vendorId;
    }

    const { count, rows } = await Payout.findAndCountAll({
        where,
        limit,
        offset,
        include: [{
            model: User,
            as: 'vendor',
            attributes: ['id', 'name', 'email']
        }],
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

// @desc    Get payout by ID
// @route   GET /api/admin/payouts/:id
// @access  Private/Admin
exports.getPayoutById = asyncHandler(async (req, res, next) => {
    const payout = await Payout.findByPk(req.params.id, {
        include: [{
            model: User,
            as: 'vendor',
            attributes: ['id', 'name', 'email']
        }]
    });

    if (!payout) {
        return next(new ErrorResponse(`Payout not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: payout
    });
});

// @desc    Update payout status
// @route   PUT /api/admin/payouts/:id/status
// @access  Private/Admin
exports.updatePayoutStatus = asyncHandler(async (req, res, next) => {
    const { status, notes } = req.body;
    const payout = await Payout.findByPk(req.params.id);

    if (!payout) {
        return next(new ErrorResponse(`Payout not found with id of ${req.params.id}`, 404));
    }

    await payout.update({
        status: status || payout.status,
        notes: notes || payout.notes,
        processedAt: status === 'processed' ? new Date() : payout.processedAt
    });

    res.status(200).json({
        success: true,
        message: 'Payout status updated successfully',
        data: payout
    });
});

// @desc    Process payouts
// @route   POST /api/admin/payouts/process
// @access  Private/Admin
exports.processPayouts = asyncHandler(async (req, res, next) => {
    // Find all pending payouts
    const pendingPayouts = await Payout.findAll({
        where: { status: 'pending' }
    });

    if (pendingPayouts.length === 0) {
        return res.status(200).json({
            success: true,
            message: 'No pending payouts to process'
        });
    }

    // Process each pending payout (in a real implementation, this would integrate with payment gateways)
    const results = [];
    for (const payout of pendingPayouts) {
        try {
            // In a real implementation, this would call a payment gateway API
            // For now, we'll just mark as processed
            await payout.update({
                status: 'processed',
                processedAt: new Date(),
                notes: 'Processed via bulk payout operation'
            });
            
            results.push({
                payoutId: payout.id,
                status: 'success',
                message: 'Payout processed successfully'
            });
        } catch (error) {
            results.push({
                payoutId: payout.id,
                status: 'error',
                message: error.message
            });
        }
    }

    res.status(200).json({
        success: true,
        message: `${results.filter(r => r.status === 'success').length} payouts processed`,
        data: results
    });
});