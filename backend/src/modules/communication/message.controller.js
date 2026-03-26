const Message = require('./Message');
const { User } = require('../identity/User');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all messages
// @route   GET /api/admin/messages
// @access  Private/Admin
exports.getMessages = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.status = req.query.status;
    }
    if (req.query.type) {
        where.type = req.query.type;
    }
    if (req.query.priority) {
        where.priority = req.query.priority;
    }

    const { count, rows } = await Message.findAndCountAll({
        where,
        limit,
        offset,
        include: [
            {
                model: User,
                as: 'sender',
                attributes: ['id', 'name', 'email']
            },
            {
                model: User,
                as: 'recipient',
                attributes: ['id', 'name', 'email']
            }
        ],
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

// @desc    Get message by ID
// @route   GET /api/admin/messages/:id
// @access  Private/Admin
exports.getMessageById = asyncHandler(async (req, res, next) => {
    const message = await Message.findByPk(req.params.id, {
        include: [
            {
                model: User,
                as: 'sender',
                attributes: ['id', 'name', 'email']
            },
            {
                model: User,
                as: 'recipient',
                attributes: ['id', 'name', 'email']
            }
        ]
    });

    if (!message) {
        return next(new ErrorResponse(`Message not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: message
    });
});

// @desc    Update message
// @route   PUT /api/admin/messages/:id
// @access  Private/Admin
exports.updateMessage = asyncHandler(async (req, res, next) => {
    const message = await Message.findByPk(req.params.id);

    if (!message) {
        return next(new ErrorResponse(`Message not found with id of ${req.params.id}`, 404));
    }

    await message.update(req.body);

    res.status(200).json({
        success: true,
        data: message
    });
});

// @desc    Delete message
// @route   DELETE /api/admin/messages/:id
// @access  Private/Admin
exports.deleteMessage = asyncHandler(async (req, res, next) => {
    const message = await Message.findByPk(req.params.id);

    if (!message) {
        return next(new ErrorResponse(`Message not found with id of ${req.params.id}`, 404));
    }

    await message.destroy();

    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Respond to message
// @route   POST /api/admin/messages/:id/respond
// @access  Private/Admin
exports.respondToMessage = asyncHandler(async (req, res, next) => {
    const { responseMessage } = req.body;
    const message = await Message.findByPk(req.params.id);

    if (!message) {
        return next(new ErrorResponse(`Message not found with id of ${req.params.id}`, 404));
    }

    // Create a reply message
    const reply = await Message.create({
        senderId: req.user.id, // Admin user ID
        recipientId: message.senderId,
        subject: `Re: ${message.subject}`,
        content: responseMessage,
        type: 'reply',
        priority: 'normal',
        status: 'sent'
    });

    // Update original message status to 'replied'
    await message.update({
        status: 'replied',
        repliedAt: new Date()
    });

    res.status(200).json({
        success: true,
        message: 'Reply sent successfully',
        data: reply
    });
});

// @desc    Send message
// @route   POST /api/messages
// @access  Private
exports.sendMessage = asyncHandler(async (req, res, next) => {
    const { recipientId, subject, content, type } = req.body;

    const message = await Message.create({
        senderId: req.user.id,
        recipientId,
        subject,
        content,
        type: type || 'general',
        priority: 'normal',
        status: 'sent'
    });

    res.status(201).json({
        success: true,
        data: message
    });
});

// @desc    Get my messages
// @route   GET /api/messages/my-messages
// @access  Private
exports.getMyMessages = asyncHandler(async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {
        [require('sequelize').Op.or]: [
            { senderId: req.user.id },
            { recipientId: req.user.id }
        ]
    };

    const { count, rows } = await Message.findAndCountAll({
        where,
        limit,
        offset,
        include: [
            {
                model: User,
                as: 'sender',
                attributes: ['id', 'name', 'email']
            },
            {
                model: User,
                as: 'recipient',
                attributes: ['id', 'name', 'email']
            }
        ],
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

// @desc    Mark message as read
// @route   PUT /api/messages/:id/read
// @access  Private
exports.markAsRead = asyncHandler(async (req, res, next) => {
    const message = await Message.findByPk(req.params.id);

    if (!message) {
        return next(new ErrorResponse(`Message not found with id of ${req.params.id}`, 404));
    }

    // Only recipient can mark as read
    if (message.recipientId !== req.user.id) {
        return next(new ErrorResponse(`Not authorized to mark this message as read`, 403));
    }

    await message.update({
        status: 'read',
        readAt: new Date()
    });

    res.status(200).json({
        success: true,
        data: message
    });
});