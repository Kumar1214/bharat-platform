const asyncHandler = require('express-async-handler');
const PaymentManager = require('../../shared/services/payment/PaymentManager');
// const Razorpay = require('razorpay'); // Removed
// const crypto = require('crypto'); // Removed
const Donation = require('./Donation');
const GaushalaProfile = require('./GaushalaProfile');
const User = require('../identity/User');

// @desc    Create Donation Order
// @route   POST /api/donations/order
// @access  Public (Rate Limited)
exports.createDonationOrder = asyncHandler(async (req, res) => {
    const { amount, gaushalaId, donorName, donorEmail, donorPhone, message } = req.body;

    // Input Validation
    if (!amount || !gaushalaId || !donorName || !donorEmail) {
        return res.status(400).json({
            success: false,
            message: 'Missing required fields: amount, gaushalaId, donorName, donorEmail'
        });
    }

    // Validate amount (must be positive number, min 100, max 1000000)
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 100 || parsedAmount > 1000000) {
        return res.status(400).json({
            success: false,
            message: 'Invalid amount. Must be between ₹100 and ₹10,00,000'
        });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(donorEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email format'
        });
    }

    // Validate Gaushala exists
    const gaushala = await GaushalaProfile.findByPk(gaushalaId);
    if (!gaushala) {
        return res.status(404).json({
            success: false,
            message: 'Gaushala not found'
        });
    }

    // Sanitize inputs (prevent XSS)
    const sanitizedData = {
        donorName: donorName.trim().substring(0, 100),
        donorEmail: donorEmail.trim().toLowerCase().substring(0, 100),
        donorPhone: donorPhone ? donorPhone.trim().substring(0, 15) : null,
        message: message ? message.trim().substring(0, 500) : null
    };

    try {
        // Use PaymentManager to create order (Abstracts Razorpay)
        // Amount passed in paisa
        const orderAmount = Math.round(parsedAmount * 100);
        const order = await PaymentManager.createOrder(orderAmount, 'INR', {
            receipt: `donation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            notes: { gaushalaId: String(gaushalaId), donorEmail: sanitizedData.donorEmail }
        });

        // Create Donation Record
        const donation = await Donation.create({
            amount: parsedAmount,
            currency: 'INR',
            donorName: sanitizedData.donorName,
            donorEmail: sanitizedData.donorEmail,
            donorPhone: sanitizedData.donorPhone,
            message: sanitizedData.message,
            gaushalaId,
            userId: req.user ? req.user.id : null,
            orderId: order.id,
            status: 'initiated'
        });

        res.status(201).json({
            success: true,
            order,
            donationId: donation.id
        });
    } catch (error) {
        console.error('Payment Manager Error:', error);
        res.status(500).json({ success: false, message: 'Payment initiation failed: ' + error.message });
    }
});

// @desc    Verify Payment
// @route   POST /api/donations/verify
// @access  Public
exports.verifyDonation = asyncHandler(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, donationId } = req.body;

    try {
        const isAuthentic = await PaymentManager.verifyPayment({
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            signature: razorpay_signature
        });

        if (isAuthentic) {
            const donation = await Donation.findByPk(donationId);
            if (donation) {
                donation.paymentId = razorpay_payment_id;
                donation.status = 'completed';
                await donation.save();
            }

            res.status(200).json({
                success: true,
                message: 'Payment verified successfully',
                donationId
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Invalid signature'
            });
        }
    } catch (error) {
        console.error('Payment Verification Error:', error);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
});

// @desc    Get All Donations (Admin)
// @route   GET /api/donations
// @access  Admin/GaushalaOwner
exports.getDonations = asyncHandler(async (req, res) => {
    // If gaushala owner, filter by their gaushala
    let where = {};
    if (req.user.role === 'gaushala_owner') {
        const gaushala = await GaushalaProfile.findOne({ where: { owner: req.user.id } });
        if (gaushala) {
            where.gaushalaId = gaushala.id;
        } else {
            return res.status(200).json({ success: true, count: 0, data: [] });
        }
    }

    const donations = await Donation.findAll({
        where,
        include: [
            { model: GaushalaProfile, as: 'gaushala', attributes: ['name', 'id'] },
            { model: User, as: 'user', attributes: ['firstName', 'lastName', 'email'] }
        ],
        order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
        success: true,
        count: donations.length,
        data: donations
    });
});

// @desc    Release Donation Funds
// @route   PUT /api/donations/:id/release
// @access  Admin
exports.releaseDonation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const donation = await Donation.findByPk(id);
    if (!donation) {
        return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    if (donation.status !== 'completed') {
        return res.status(400).json({ success: false, message: 'Donation must be completed before release' });
    }

    donation.status = 'released';
    await donation.save();

    res.status(200).json({
        success: true,
        message: 'Donation funds released to Gaushala',
        data: donation
    });
});
