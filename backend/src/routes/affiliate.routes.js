const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAffiliateDashboard,
  applyForAffiliate,
  getAffiliateCommissions,
  getAffiliateReferrals,
  getAffiliatePayments,
  getAffiliateLink,
  getAllAffiliates,
  updateAffiliateStatus,
  processCommission
} = require('../controllers/affiliateController');

// Public routes
router.post('/apply', protect, applyForAffiliate);

// Private routes for affiliates
router.use(protect);
router.get('/dashboard', getAffiliateDashboard);
router.get('/commissions', getAffiliateCommissions);
router.get('/referrals', getAffiliateReferrals);
router.get('/payments', getAffiliatePayments);
router.get('/link', getAffiliateLink);

// Admin routes
router.use(authorize('admin'));
router.get('/', getAllAffiliates);
router.put('/:id/status', updateAffiliateStatus);
router.post('/process-commission', processCommission);

module.exports = router;