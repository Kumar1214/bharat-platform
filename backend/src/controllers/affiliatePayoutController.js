const Affiliate = require('../models/Affiliate');
const AffiliateCommission = require('../models/AffiliateCommission');
const AffiliatePayout = require('../models/AffiliatePayout');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

// @desc    Request a payout
// @route   POST /api/affiliates/payout/request
// @access  Private
exports.requestPayout = async (req, res, next) => {
  try {
    const { amount, paymentMethod } = req.body;

    // Find affiliate account
    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    if (affiliate.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Your affiliate account must be approved to request a payout'
      });
    }

    // Calculate available balance
    const unpaidCommissions = await AffiliateCommission.findAll({
      where: {
        affiliateId: affiliate.id,
        status: { [Op.in]: ['confirmed', 'pending'] }
      }
    });

    const availableBalance = unpaidCommissions.reduce((sum, c) => 
      sum + parseFloat(c.commissionAmount), 0
    );

    // Check minimum payout threshold
    const minPayout = parseFloat(affiliate.paymentThreshold) || 100;
    if (amount < minPayout) {
      return res.status(400).json({
        success: false,
        message: `Minimum payout amount is ₹${minPayout}`
      });
    }

    if (amount > availableBalance) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance for this payout',
        availableBalance
      });
    }

    // Check for pending payout requests
    const pendingPayout = await AffiliatePayout.findOne({
      where: {
        affiliateId: affiliate.id,
        status: { [Op.in]: ['pending', 'processing'] }
      }
    });

    if (pendingPayout) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending payout request'
      });
    }

    // Validate payment method details
    if (paymentMethod === 'upi' && !req.body.upiId) {
      return res.status(400).json({
        success: false,
        message: 'UPI ID is required for UPI payments'
      });
    }

    if (paymentMethod === 'bank_transfer' && (!req.body.bankAccountNumber || !req.body.bankIfscCode)) {
      return res.status(400).json({
        success: false,
        message: 'Bank account number and IFSC code are required'
      });
    }

    // Create payout request
    const payout = await AffiliatePayout.create({
      affiliateId: affiliate.id,
      amount,
      paymentMethod,
      upiId: req.body.upiId,
      upiName: req.body.upiName,
      bankName: req.body.bankName,
      bankAccountNumber: req.body.bankAccountNumber,
      bankIfscCode: req.body.bankIfscCode,
      bankAccountName: req.body.bankAccountName,
      walletPhone: req.body.walletPhone,
      walletType: req.body.walletType,
      status: 'pending',
      requestedAt: new Date()
    });

    logger.info(`Payout requested by affiliate ${affiliate.id}: ₹${amount}`);

    res.status(201).json({
      success: true,
      data: payout,
      message: 'Payout request submitted successfully'
    });
  } catch (error) {
    logger.error(`Error requesting payout: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while requesting payout'
    });
  }
};

// @desc    Get user's payout history
// @route   GET /api/affiliates/payout/history
// @access  Private
exports.getMyPayoutHistory = async (req, res, next) => {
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

    const payouts = await AffiliatePayout.findAndCountAll({
      where: whereCondition,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['requestedAt', 'DESC']]
    });

    // Calculate totals
    const completedPayouts = await AffiliatePayout.findAll({
      where: {
        affiliateId: affiliate.id,
        status: 'completed'
      }
    });

    const totalPaid = completedPayouts.reduce((sum, p) => 
      sum + parseFloat(p.amount), 0
    );

    res.status(200).json({
      success: true,
      count: payouts.rows.length,
      total: payouts.count,
      page: parseInt(page),
      totalPages: Math.ceil(payouts.count / parseInt(limit)),
      totalPaid,
      data: payouts.rows
    });
  } catch (error) {
    logger.error(`Error getting payout history: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching payout history'
    });
  }
};

// @desc    Update payment details
// @route   PUT /api/affiliates/payout/payment-details
// @access  Private
exports.updatePaymentDetails = async (req, res, next) => {
  try {
    const { paymentMethod, upiId, upiName, bankName, bankAccountNumber, bankIfscCode, bankAccountName, walletPhone, walletType } = req.body;

    const affiliate = await Affiliate.findOne({
      where: { userId: req.user.id }
    });

    if (!affiliate) {
      return res.status(404).json({
        success: false,
        message: 'Affiliate account not found'
      });
    }

    // Update payment details
    const paymentDetails = {
      paymentMethod,
      ...(upiId && { upiId }),
      ...(upiName && { upiName }),
      ...(bankName && { bankName }),
      ...(bankAccountNumber && { bankAccountNumber: maskBankAccount(bankAccountNumber) }),
      ...(bankIfscCode && { bankIfscCode }),
      ...(bankAccountName && { bankAccountName }),
      ...(walletPhone && { walletPhone }),
      ...(walletType && { walletType })
    };

    await affiliate.update({
      paymentMethod,
      paymentDetails
    });

    // If UPI, also update directly for quick access
    if (paymentMethod === 'upi') {
      await affiliate.update({ paymentDetails: { ...paymentDetails, upiId } });
    }

    logger.info(`Payment details updated for affiliate ${affiliate.id}`);

    res.status(200).json({
      success: true,
      message: 'Payment details updated successfully'
    });
  } catch (error) {
    logger.error(`Error updating payment details: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating payment details'
    });
  }
};

// @desc    Get all payout requests (Admin)
// @route   GET /api/affiliates/payout
// @access  Private/Admin
exports.getAllPayoutRequests = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, paymentMethod, search } = req.query;

    const whereCondition = {};
    if (status) {
      whereCondition.status = status;
    }
    if (paymentMethod) {
      whereCondition.paymentMethod = paymentMethod;
    }

    const include = [{
      model: Affiliate,
      as: 'affiliate',
      include: [{
        model: require('../modules/identity/User'),
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    }];

    const payouts = await AffiliatePayout.findAndCountAll({
      where: whereCondition,
      include,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['requestedAt', 'DESC']]
    });

    // Calculate stats
    const stats = {
      totalPending: 0,
      totalProcessing: 0,
      totalCompleted: 0,
      totalRejected: 0
    };

    const pendingStats = await AffiliatePayout.findAll({
      where: { status: { [Op.in]: ['pending', 'processing'] } },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ]
    });

    res.status(200).json({
      success: true,
      count: payouts.rows.length,
      total: payouts.count,
      page: parseInt(page),
      totalPages: Math.ceil(payouts.count / parseInt(limit)),
      stats,
      data: payouts.rows
    });
  } catch (error) {
    logger.error(`Error getting all payout requests: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching payout requests'
    });
  }
};

// @desc    Process payout (Admin)
// @route   PUT /api/affiliates/payout/process/:id
// @access  Private/Admin
exports.processPayout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, transactionId, transactionProof, adminNotes } = req.body;

    const payout = await AffiliatePayout.findByPk(id, {
      include: [{ model: Affiliate, as: 'affiliate' }]
    });

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: 'Payout request not found'
      });
    }

    if (!['approved', 'processing', 'completed', 'rejected', 'failed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const updateData = {
      status,
      adminNotes
    };

    if (transactionId) {
      updateData.transactionId = transactionId;
    }

    if (transactionProof) {
      updateData.transactionProof = transactionProof;
    }

    if (status === 'processing') {
      updateData.processedAt = new Date();
    } else if (status === 'completed') {
      updateData.completedAt = new Date();
      
      // Update affiliate's total paid
      const affiliate = payout.affiliate;
      await affiliate.update({
        totalCommissionPaid: parseFloat(affiliate.totalCommissionPaid) + parseFloat(payout.amount)
      });

      // Mark commissions as paid
      await AffiliateCommission.update(
        { status: 'paid', paidAt: new Date() },
        {
          where: {
            affiliateId: payout.affiliateId,
            status: { [Op.in]: ['confirmed', 'pending'] }
          }
        }
      );
    } else if (status === 'rejected') {
      updateData.rejectedAt = new Date();
    }

    await payout.update(updateData);

    logger.info(`Payout ${payout.id} ${status} by admin`);

    res.status(200).json({
      success: true,
      data: payout,
      message: `Payout ${status} successfully`
    });
  } catch (error) {
    logger.error(`Error processing payout: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while processing payout'
    });
  }
};

// @desc    Cancel payout request
// @route   PUT /api/affiliates/payout/cancel/:id
// @access  Private/Admin
exports.cancelPayoutRequest = async (req, res, next) => {
  try {
    const { id } = req.params;

    const payout = await AffiliatePayout.findByPk(id);

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: 'Payout request not found'
      });
    }

    if (!['pending', 'processing'].includes(payout.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a payout that is not pending or processing'
      });
    }

    await payout.update({
      status: 'rejected',
      rejectedAt: new Date(),
      rejectionReason: req.body.reason || 'Cancelled by admin'
    });

    logger.info(`Payout ${id} cancelled by admin`);

    res.status(200).json({
      success: true,
      message: 'Payout request cancelled'
    });
  } catch (error) {
    logger.error(`Error cancelling payout: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling payout'
    });
  }
};

// Helper function to mask bank account number
function maskBankAccount(accountNumber) {
  if (!accountNumber || accountNumber.length < 4) return '****';
  return '****' + accountNumber.slice(-4);
}
