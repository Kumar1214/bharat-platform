const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    requestPayout,
    getMyPayoutHistory,
    getAllPayoutRequests,
    processPayout,
    cancelPayoutRequest,
    updatePaymentDetails
} = require('../controllers/affiliatePayoutController');

// User routes - require authentication
router.use(protect);

// User: Request a payout
router.post('/request', requestPayout);

// User: Get payout history
router.get('/history', getMyPayoutHistory);

// User: Update payment details (UPI/Bank)
router.put('/payment-details', updatePaymentDetails);

// Admin routes - require admin authorization
router.use(authorize('admin'));

// Admin: Get all payout requests
router.get('/', getAllPayoutRequests);

// Admin: Process payout (approve/reject)
router.put('/process/:id', processPayout);

// Admin: Cancel payout request
router.put('/cancel/:id', cancelPayoutRequest);

module.exports = router;
