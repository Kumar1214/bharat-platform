const { Wallet } = require('./Wallet');
const { User } = require('../identity/User');
const { Transaction } = require('../identity/Transaction');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all wallets
// @route   GET /api/admin/wallets
// @access  Private/Admin
exports.getAllWallets = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.status) {
        where.status = req.query.status;
    }

    const { count, rows } = await Wallet.findAndCountAll({
        where,
        limit,
        offset,
        include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email']
        }],
        order: [['balance', 'DESC']]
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

// @desc    Get user wallet
// @route   GET /api/admin/wallets/:userId
// @access  Private/Admin
exports.getUserWallet = asyncHandler(async (req, res, next) => {
    const wallet = await Wallet.findOne({
        where: { userId: req.params.userId },
        include: [{
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email']
        }]
    });

    if (!wallet) {
        return next(new ErrorResponse(`Wallet not found for user with id of ${req.params.userId}`, 404));
    }

    res.status(200).json({
        success: true,
        data: wallet
    });
});

// @desc    Adjust wallet balance
// @route   POST /api/admin/wallets/:userId/adjust
// @access  Private/Admin
exports.adjustWalletBalance = asyncHandler(async (req, res, next) => {
    const { amount, type, reason } = req.body;
    const userId = req.params.userId;

    if (!['credit', 'debit'] .includes(type)) {
        return next(new ErrorResponse('Invalid adjustment type. Use "credit" or "debit"', 400));
    }

    if (typeof amount !== 'number' || amount <= 0) {
        return next(new ErrorResponse('Amount must be a positive number', 400));
    }

    const wallet = await Wallet.findOne({ where: { userId } });

    if (!wallet) {
        return next(new ErrorResponse(`Wallet not found for user with id of ${userId}`, 404));
    }

    // Calculate new balance based on adjustment type
    let newBalance;
    if (type === 'credit') {
        newBalance = wallet.balance + amount;
    } else { // debit
        if (wallet.balance < amount) {
            return next(new ErrorResponse('Insufficient balance for debit operation', 400));
        }
        newBalance = wallet.balance - amount;
    }

    // Update wallet balance
    await wallet.update({ balance: newBalance });

    // Create transaction record
    await Transaction.create({
        userId: userId,
        type: type,
        amount: amount,
        description: reason || `Admin ${type} adjustment`,
        referenceId: `ADJ-${Date.now()}`,
        status: 'completed'
    });

    res.status(200).json({
        success: true,
        message: `Wallet ${type} adjustment successful`,
        data: {
            wallet: wallet,
            transaction: {
                type,
                amount,
                description: reason || `Admin ${type} adjustment`,
                referenceId: `ADJ-${Date.now()}`
            }
        }
    });
});

// @desc    Get wallet transactions
// @route   GET /api/admin/wallets/transactions
// @access  Private/Admin
exports.getWalletTransactions = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.type) {
        where.type = req.query.type;
    }
    if (req.query.userId) {
        where.userId = req.query.userId;
    }
    if (req.query.status) {
        where.status = req.query.status;
    }

    const { count, rows } = await Transaction.findAndCountAll({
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