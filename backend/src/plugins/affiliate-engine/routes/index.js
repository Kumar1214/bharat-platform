const express = require('express');
const router = express.Router();
const AffiliateController = require('../controllers/AffiliateController');
const { protect } = require('../../../middleware/auth');

router.get('/dashboard', protect, AffiliateController.getAffiliateDashboard);
router.post('/apply', protect, AffiliateController.applyForAffiliate);
router.get('/links', protect, AffiliateController.getLinks);

module.exports = router;
