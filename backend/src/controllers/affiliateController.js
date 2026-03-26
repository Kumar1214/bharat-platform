const Affiliate = require('../models/Affiliate');
const AffiliateTracking = require('../models/AffiliateTracking');
const AffiliateCommission = require('../models/AffiliateCommission');
const Order = require('../models/Order');
const User = require('../modules/identity/User');
const { generateReferralCode } = require('../utils/helpers');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// @desc    Get affiliate dashboard stats
// @route   GET /api/affiliates/dashboard
// @access  Private
exports.getAffiliateDashboard = async (req, res, next) => {
  try {
    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id },
      include: [{
        model: AffiliateCommission,
        as: 'commissions',
        where: { status: 'confirmed' },
        required: false
      }]
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    // Calculate stats
    const stats = {
      totalClicks: affiliate.totalClicks,
      totalConversions: affiliate.totalConversions,
      totalCommissionEarned: parseFloat(affiliate.totalCommissionEarned),
      totalCommissionPaid: parseFloat(affiliate.totalCommissionPaid),
      pendingCommission: 0, // Calculate from pending commissions
      availableForPayout: 0, // Calculate based on threshold
      approved: affiliate.status === 'approved'
    };

    // Calculate pending commission
    const pendingCommissions = await AffiliateCommission.findAll({
      where: {
        affiliateId: affiliate.id,
        status: 'pending'
      }
    });

    stats.pendingCommission = pendingCommissions.reduce((sum, commission) =>
      sum + parseFloat(commission.commissionAmount), 0
    );

    // Calculate available for payout
    const unpaidCommissions = await AffiliateCommission.findAll({
      where: {
        affiliateId: affiliate.id,
        status: { [Op.in]: ['confirmed', 'pending'] }
      }
    });

    const totalUnpaid = unpaidCommissions.reduce((sum, commission) =>
      sum + parseFloat(commission.commissionAmount), 0
    );

    stats.availableForPayout = totalUnpaid >= affiliate.paymentThreshold ? totalUnpaid : 0;

    res.status(200).json({
      success: true,
      data: {
        affiliate: {
          id: affiliate.id,
          affiliateCode: affiliate.affiliateCode,
          commissionRate: parseFloat(affiliate.commissionRate),
          commissionType: affiliate.commissionType,
          status: affiliate.status,
          joinedAt: affiliate.joinedAt
        },
        stats
      }
    });
  } catch (error) {
    logger.error(`Error getting affiliate dashboard: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliate dashboard'
    });
  }
};

// @desc    Apply to become an affiliate
// @route   POST /api/affiliates/apply
// @access  Private
exports.applyForAffiliate = async (req, res, next) => {
  try {
    // Check if user already has an affiliate account
    const existingAffiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (existingAffiliate) {
      return res.status(400).json({
        success: false,
        message: 'You already have an affiliate account'
      });
    }

    // Create affiliate account
    const affiliateCode = await generateReferralCode(); // Assuming this function exists

    const affiliate = await Affiliate.create({
      userId: req.user.id,
      affiliateCode,
      commissionRate: req.body.commissionRate || 10,
      commissionType: req.body.commissionType || 'percentage',
      termsAccepted: req.body.termsAccepted || false,
      paymentMethod: req.body.paymentMethod,
      paymentDetails: req.body.paymentDetails || {},
      status: req.body.termsAccepted ? 'pending' : 'pending' // Usually requires admin approval
    });

    res.status(201).json({
      success: true,
      data: {
        affiliateCode: affiliate.affiliateCode,
        status: affiliate.status,
        message: 'Affiliate application submitted successfully'
      }
    });
  } catch (error) {
    logger.error(`Error applying for affiliate: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while applying for affiliate program'
    });
  }
};

// @desc    Get affiliate commissions
// @route   GET /api/affiliates/commissions
// @access  Private
exports.getAffiliateCommissions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    const whereCondition = { affiliateId: affiliate.id };
    if (status) {
      whereCondition.status = status;
    }

    const commissions = await AffiliateCommission.findAndCountAll({
      where: whereCondition,
      include: [{
        model: Order,
        as: 'order',
        attributes: ['id', 'orderId', 'totalAmount', 'orderStatus']
      }],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: commissions.rows.length,
      total: commissions.count,
      page: parseInt(page),
      totalPages: Math.ceil(commissions.count / parseInt(limit)),
      data: commissions.rows
    });
  } catch (error) {
    logger.error(`Error getting affiliate commissions: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliate commissions'
    });
  }
};

// @desc    Get affiliate referrals
// @route   GET /api/affiliates/referrals
// @access  Private
exports.getAffiliateReferrals = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    const whereCondition = { affiliateId: affiliate.id };
    if (status) {
      whereCondition.status = status;
    }

    const referrals = await AffiliateTracking.findAndCountAll({
      where: whereCondition,
      include: [{
        model: Order,
        as: 'order',
        attributes: ['id', 'orderId', 'totalAmount', 'orderStatus']
      }],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['clickDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: referrals.rows.length,
      total: referrals.count,
      page: parseInt(page),
      totalPages: Math.ceil(referrals.count / parseInt(limit)),
      data: referrals.rows
    });
  } catch (error) {
    logger.error(`Error getting affiliate referrals: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliate referrals'
    });
  }
};

// @desc    Get affiliate payment history
// @route   GET /api/affiliates/payments
// @access  Private
exports.getAffiliatePayments = async (req, res, next) => {
  try {
    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    // This would typically come from a separate payments table
    // For now, we'll return commission records marked as paid
    const paidCommissions = await AffiliateCommission.findAll({
      where: {
        affiliateId: affiliate.id,
        status: 'paid'
      },
      order: [['paidAt', 'DESC']],
      limit: 10
    });

    res.status(200).json({
      success: true,
      data: paidCommissions
    });
  } catch (error) {
    logger.error(`Error getting affiliate payments: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliate payments'
    });
  }
};

// @desc    Get affiliate link
// @route   GET /api/affiliates/link
// @access  Private
exports.getAffiliateLink = async (req, res, next) => {
  try {
    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate || affiliate.status !== 'approved') {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found or not approved'
      });
    }

    const baseUrl = process.env.CLIENT_URL || 'https://bharatworld.org';
    const affiliateLink = `${baseUrl}?ref=${affiliate.affiliateCode}`;

    res.status(200).json({
      success: true,
      data: {
        affiliateCode: affiliate.affiliateCode,
        affiliateLink,
        qrCode: `${baseUrl}/api/affiliates/qrcode/${affiliate.affiliateCode}`
      }
    });
  } catch (error) {
    logger.error(`Error getting affiliate link: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliate link'
    });
  }
};

// @desc    Admin: Get all affiliates
// @route   GET /api/affiliates
// @access  Private/Admin
exports.getAllAffiliates = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;

    const whereCondition = {};
    if (status) {
      whereCondition.status = status;
    }
    if (search) {
      whereCondition[Op.or] = [
        { '$User.firstName$': { [Op.like]: `%${search}%` } },
        { '$User.lastName$': { [Op.like]: `%${search}%` } },
        { '$User.email$': { [Op.like]: `%${search}%` } },
        { affiliateCode: { [Op.like]: `%${search}%` } }
      ];
    }

    const affiliates = await Affiliate.findAndCountAll({
      where: whereCondition,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: affiliates.rows.length,
      total: affiliates.count,
      page: parseInt(page),
      totalPages: Math.ceil(affiliates.count / parseInt(limit)),
      data: affiliates.rows
    });
  } catch (error) {
    logger.error(`Error getting all affiliates: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching affiliates'
    });
  }
};

// @desc    Admin: Update affiliate status
// @route   PUT /api/affiliates/:id/status
// @access  Private/Admin
exports.updateAffiliateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    const affiliate = await Affiliate.findByPk(id);
    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate not found'
      });
    }

    await affiliate.update({ status });

    res.status(200).json({
      success: true,
      data: affiliate,
      message: `Affiliate status updated to ${status}`
    });
  } catch (error) {
    logger.error(`Error updating affiliate status: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating affiliate status'
    });
  }
};

// @desc    Process affiliate commission
// @route   POST /api/affiliates/process-commission
// @access  Private (Internal)
exports.processCommission = async (req, res, next) => {
  try {
    const { orderId, affiliateCode, orderAmount } = req.body;

    // Find the affiliate by code
    const affiliate = await Affiliate.findOne({
      where: { affiliateCode, status: 'approved' }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate not found or not approved'
      });
    }

    // Get the order
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Calculate commission
    let commissionAmount = 0;
    if (affiliate.commissionType === 'percentage') {
      commissionAmount = (orderAmount * parseFloat(affiliate.commissionRate)) / 100;
    } else {
      commissionAmount = parseFloat(affiliate.commissionRate);
    }

    // Create commission record
    const commission = await AffiliateCommission.create({
      affiliateId: affiliate.id,
      orderId: order.id,
      orderAmount: orderAmount,
      commissionAmount,
      commissionRate: affiliate.commissionRate,
      commissionType: affiliate.commissionType,
      conversionDate: new Date(),
      status: 'pending' // Will be confirmed after order is completed
    });

    // Update affiliate stats
    await affiliate.update({
      totalConversions: affiliate.totalConversions + 1,
      totalCommissionEarned: parseFloat(affiliate.totalCommissionEarned) + commissionAmount,
      lastCommissionAt: new Date()
    });

    res.status(201).json({
      success: true,
      data: commission,
      message: 'Commission processed successfully'
    });
  } catch (error) {
    logger.error(`Error processing commission: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while processing commission'
    });
  }
};