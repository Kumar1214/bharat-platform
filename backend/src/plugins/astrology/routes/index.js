const express = require('express');
const router = express.Router();
const AstrologyController = require('../controllers/AstrologyController');

// Astrology routes
router.get('/kundali', (req, res) => AstrologyController.getKundali(req, res));
router.get('/horoscope', (req, res) => AstrologyController.getHoroscope(req, res));
router.get('/panchang/today', (req, res) => AstrologyController.getPanchang(req, res));
router.get('/astrologers', (req, res) => AstrologyController.getAstrologers(req, res));
router.put('/consultations/:id/status', (req, res) => AstrologyController.updateConsultationStatus(req, res));
router.put('/consultations/status', (req, res) => AstrologyController.updateConsultationStatus(req, res)); // Frontend fallback

module.exports = router;
