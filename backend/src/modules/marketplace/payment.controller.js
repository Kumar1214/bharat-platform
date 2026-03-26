const asyncHandler = require('express-async-handler');
const PaymentManager = require('../../shared/services/payment/PaymentManager');

// @desc    Create a payment order
// @route   POST /api/v1/payments/create-order
// @access  Private
exports.createOrder = asyncHandler(async (req, res) => {
    const { amount, currency, options } = req.body;
    
    if (!amount) {
        return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    try {
        const order = await PaymentManager.createOrder(amount, currency || 'INR', options);
        res.status(200).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create payment order', error: error.message });
    }
});

// @desc    Verify payment signature
// @route   POST /api/v1/payments/verify
// @access  Private
exports.verifyPayment = asyncHandler(async (req, res) => {
    try {
        const isValid = await PaymentManager.verifyPayment(req.body);
        
        if (isValid) {
            res.status(200).json({ success: true, message: 'Payment verified successfully' });
        } else {
            res.status(400).json({ success: false, message: 'Payment verification failed: Invalid signature' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Payment verification error', error: error.message });
    }
});
