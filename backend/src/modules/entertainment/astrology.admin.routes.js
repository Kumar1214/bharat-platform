const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const astrologyController = require('./astrology.controller');

// All astrology routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

// Astrology routes
router.get('/astrology/profiles', astrologyController.getAllProfiles);
router.get('/astrology/profiles/:id', astrologyController.getProfileById);
router.put('/astrology/profiles/:id', astrologyController.updateProfile);
router.delete('/astrology/profiles/:id', astrologyController.deleteProfile);
router.get('/astrology/bookings', astrologyController.getAllBookings);
router.put('/astrology/bookings/:id/status', astrologyController.updateBookingStatus);

module.exports = router;