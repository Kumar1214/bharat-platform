const express = require('express');
const {
    createDonationOrder,
    verifyDonation,
    getDonations,
    releaseDonation
} = require('./donation.controller');

const router = express.Router();

const { protect, authorize } = require('../../shared/middleware/protect');
const rateLimit = require('express-rate-limit');

// Rate limiting for donation endpoints to prevent abuse
const donationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // limit each IP to 10 donation attempts per windowMs
    message: 'Too many donation attempts from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

// Public routes (with rate limiting for security)
router.post('/order', donationLimiter, createDonationOrder);
router.post('/verify', donationLimiter, verifyDonation);

// Protected Admin/Gaushala Owner Routes
router.get('/', protect, authorize('admin', 'gaushala_owner'), getDonations);
router.put('/:id/release', protect, authorize('admin'), releaseDonation);

module.exports = router;
