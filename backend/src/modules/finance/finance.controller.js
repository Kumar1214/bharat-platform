const { Op, fn, col } = require('sequelize');
const { Order } = require('../marketplace/Order');
const { Transaction } = require('../identity/Transaction');
const { Wallet } = require('./Wallet');
const { Payout } = require('./Payout');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get financial overview
// @route   GET /api/admin/finance/overview
// @access  Private/Admin
exports.getFinancialOverview = asyncHandler(async (req, res) => {
    // Calculate total revenue
    const totalRevenue = await Order.sum('grandTotal', {
        where: { status: 'delivered' }
    });
    
    // Calculate pending payouts
    const pendingPayouts = await Payout.sum('amount', {
        where: { status: 'pending' }
    });
    
    // Calculate today's revenue
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todaysRevenue = await Order.sum('grandTotal', {
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: today,
                [Op.lt]: tomorrow
            }
        }
    });
    
    // Calculate this month's revenue
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const monthlyRevenue = await Order.sum('grandTotal', {
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: startOfMonth,
                [Op.lte]: endOfMonth
            }
        }
    });
    
    res.status(200).json({
        success: true,
        data: {
            totalRevenue: totalRevenue || 0,
            pendingPayouts: pendingPayouts || 0,
            todaysRevenue: todaysRevenue || 0,
            monthlyRevenue: monthlyRevenue || 0
        }
    });
});

// @desc    Get transaction history
// @route   GET /api/admin/finance/transactions
// @access  Private/Admin
exports.getTransactionHistory = asyncHandler(async (req, res) => {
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
    if (req.query.startDate && req.query.endDate) {
        where.createdAt = {
            [Op.gte]: new Date(req.query.startDate),
            [Op.lte]: new Date(req.query.endDate)
        };
    }
    
    const { count, rows } = await Transaction.findAndCountAll({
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

// @desc    Get financial reports
// @route   GET /api/admin/finance/reports
// @access  Private/Admin
exports.getFinancialReports = asyncHandler(async (req, res) => {
    const period = req.query.period || 'monthly'; // daily, weekly, monthly, yearly
    
    let startDate, endDate;
    const now = new Date();
    
    switch(period) {
        case 'daily':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 1);
            break;
        case 'weekly':
            const dayOfWeek = now.getDay();
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
            endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 7);
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            break;
        case 'yearly':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear() + 1, 0, 1);
            break;
        default:
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }
    
    // Get revenue by date range
    const revenueByPeriod = await Order.findAll({
        attributes: [
            'createdAt',
            ['grandTotal', 'revenue']
        ],
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: startDate,
                [Op.lt]: endDate
            }
        },
        order: [['createdAt', 'ASC']]
    });
    
    // Get revenue by category
    const revenueByCategory = await Order.findAll({
        attributes: [
            'category',
            [fn('SUM', col('grandTotal')), 'totalRevenue']
        ],
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: startDate,
                [Op.lt]: endDate
            }
        },
        group: ['category']
    });
    
    res.status(200).json({
        success: true,
        data: {
            revenueByPeriod,
            revenueByCategory
        }
    });
});

// @desc    Get revenue stats
// @route   GET /api/admin/finance/revenue
// @access  Private/Admin
exports.getRevenueStats = asyncHandler(async (req, res) => {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    // Current month revenue
    const currentMonthRevenue = await Order.sum('grandTotal', {
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: new Date(now.getFullYear(), now.getMonth(), 1),
                [Op.lt]: new Date(now.getFullYear(), now.getMonth() + 1, 1)
            }
        }
    });
    
    // Last month revenue
    const lastMonthRevenue = await Order.sum('grandTotal', {
        where: {
            status: 'delivered',
            createdAt: {
                [Op.gte]: lastMonth,
                [Op.lt]: new Date(now.getFullYear(), now.getMonth(), 1)
            }
        }
    });
    
    // Calculate growth percentage
    const growthPercentage = lastMonthRevenue 
        ? ((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
        : 0;
    
    res.status(200).json({
        success: true,
        data: {
            currentMonthRevenue: currentMonthRevenue || 0,
            lastMonthRevenue: lastMonthRevenue || 0,
            growthPercentage: parseFloat(growthPercentage.toFixed(2))
        }
    });
});