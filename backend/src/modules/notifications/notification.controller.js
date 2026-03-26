const { Notification } = require('./Notification');
const { User } = require('../identity/User');
const { Op } = require('sequelize');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all notifications
// @route   GET /api/admin/notifications
// @access  Private/Admin
exports.getAllNotifications = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.type) {
        where.type = req.query.type;
    }
    if (req.query.status) {
        where.status = req.query.status;
    }
    if (req.query.priority) {
        where.priority = req.query.priority;
    }

    const { count, rows } = await Notification.findAndCountAll({
        where,
        limit,
        offset,
        include: [{
            model: User,
            as: 'user',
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

// @desc    Get notification by ID
// @route   GET /api/admin/notifications/:id
// @access  Private/Admin
exports.getNotificationById = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findByPk(req.params.id, {
        include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email']
        }]
    });

    if (!notification) {
        return next(new ErrorResponse(`Notification not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: notification
    });
});

// @desc    Update notification
// @route   PUT /api/admin/notifications/:id
// @access  Private/Admin
exports.updateNotification = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findByPk(req.params.id);

    if (!notification) {
        return next(new ErrorResponse(`Notification not found with id of ${req.params.id}`, 404));
    }

    await notification.update(req.body);

    res.status(200).json({
        success: true,
        data: notification
    });
});

// @desc    Delete notification
// @route   DELETE /api/admin/notifications/:id
// @access  Private/Admin
exports.deleteNotification = asyncHandler(async (req, res, next) => {
    const notification = await Notification.findByPk(req.params.id);

    if (!notification) {
        return next(new ErrorResponse(`Notification not found with id of ${req.params.id}`, 404));
    }

    await notification.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Broadcast notification to users
// @route   POST /api/admin/notifications/broadcast
// @access  Private/Admin
exports.broadcastNotification = asyncHandler(async (req, res) => {
    const { title, message, type, priority, userIds, segment } = req.body;

    // Validate required fields
    if (!title || !message) {
        return res.status(400).json({
            success: false,
            message: 'Title and message are required'
        });
    }

    // Determine target users
    let targetUsers = [];
    
    if (userIds && Array.isArray(userIds) && userIds.length > 0) {
        // Specific users
        targetUsers = await User.findAll({
            where: { id: userIds }
        });
    } else if (segment) {
        // Segment-based broadcast
        switch(segment) {
            case 'all':
                targetUsers = await User.findAll();
                break;
            case 'premium':
                targetUsers = await User.findAll({
                    where: { subscriptionTier: 'premium' }
                });
                break;
            case 'verified':
                targetUsers = await User.findAll({
                    where: { isVerified: true }
                });
                break;
            case 'active':
                // Users who logged in within the last 30 days
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

                targetUsers = await User.findAll({
                    where: {
                        lastLoginAt: {
                            [Op.gte]: thirtyDaysAgo
                        }
                    }
                });
                break;
            default:
                targetUsers = await User.findAll();
        }
    } else {
        // Default to all users
        targetUsers = await User.findAll();
    }

    // Create notifications for each target user
    const notifications = [];
    for (const user of targetUsers) {
        const notification = await Notification.create({
            userId: user.id,
            title,
            message,
            type: type || 'info',
            priority: priority || 'normal',
            status: 'unread'
        });
        
        notifications.push(notification);
    }

    res.status(201).json({
        success: true,
        message: `${notifications.length} notifications created and sent`,
        data: {
            totalRecipients: targetUsers.length,
            notificationsCreated: notifications.length
        }
    });
});