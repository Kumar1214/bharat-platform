const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment } = require('./payment.controller');
const { protect } = require('../../shared/middleware/protect');

router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);

module.exports = router;
