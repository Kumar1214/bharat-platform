const { UserAstrologyProfile } = require('./UserAstrologyProfile');
const { Appointment } = require('../marketplace/Appointment');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all astrology profiles
// @route   GET /api/admin/astrology/profiles
// @access  Private/Admin
exports.getAllProfiles = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.status = req.query.status;
    }

    const { count, rows } = await UserAstrologyProfile.findAndCountAll({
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

// @desc    Get astrology profile by ID
// @route   GET /api/admin/astrology/profiles/:id
// @access  Private/Admin
exports.getProfileById = asyncHandler(async (req, res, next) => {
    const profile = await UserAstrologyProfile.findByPk(req.params.id);

    if (!profile) {
        return next(new ErrorResponse(`Astrology profile not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: profile
    });
});

// @desc    Update astrology profile
// @route   PUT /api/admin/astrology/profiles/:id
// @access  Private/Admin
exports.updateProfile = asyncHandler(async (req, res, next) => {
    const profile = await UserAstrologyProfile.findByPk(req.params.id);

    if (!profile) {
        return next(new ErrorResponse(`Astrology profile not found with id of ${req.params.id}`, 404));
    }

    await profile.update(req.body);

    res.status(200).json({
        success: true,
        data: profile
    });
});

// @desc    Delete astrology profile
// @route   DELETE /api/admin/astrology/profiles/:id
// @access  Private/Admin
exports.deleteProfile = asyncHandler(async (req, res, next) => {
    const profile = await UserAstrologyProfile.findByPk(req.params.id);

    if (!profile) {
        return next(new ErrorResponse(`Astrology profile not found with id of ${req.params.id}`, 404));
    }

    await profile.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Get all astrology bookings
// @route   GET /api/admin/astrology/bookings
// @access  Private/Admin
exports.getAllBookings = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.status = req.query.status;
    }

    const { count, rows } = await Appointment.findAndCountAll({
        where,
        limit,
        offset,
        order: [['scheduledAt', 'ASC']]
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

// @desc    Update booking status
// @route   PUT /api/admin/astrology/bookings/:id/status
// @access  Private/Admin
exports.updateBookingStatus = asyncHandler(async (req, res, next) => {
    const { status, notes } = req.body;
    const booking = await Appointment.findByPk(req.params.id);

    if (!booking) {
        return next(new ErrorResponse(`Booking not found with id of ${req.params.id}`, 404));
    }

    await booking.update({
        status: status || booking.status,
        notes: notes || booking.notes
    });

    res.status(200).json({
        success: true,
        data: booking
    });
});