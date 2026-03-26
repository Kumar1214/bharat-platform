/**
 * Payment Webhook Routes
 *
 * SECURITY CRITICAL: These endpoints receive payment gateway webhooks
 * All payment status updates MUST go through here
 *
 * IMPORTANT: Webhook endpoints need raw body parsing, not JSON parsing
 * Stripe/Razorpay send signatures based on raw body
 *
 * API Versioning: v1 (as per project standards)
 * Routes: /api/v1/webhooks/*
 */

const express = require('express');
const router = express.Router();
const {
  handleRazorpayWebhook,
  handleStripeWebhook
} = require('../controllers/paymentWebhook.controller');

/**
 * Middleware to parse raw body for webhook verification
 * Must be applied BEFORE express.json() middleware
 */
const rawBodyBuffer = (req, res, next) => {
  req.body = Buffer.alloc(0);
  req.on('data', (chunk) => {
    req.body = Buffer.concat([req.body, chunk]);
  });
  req.on('end', () => {
    req.rawBody = req.body.toString('utf-8');
    try {
      req.body = JSON.parse(req.rawBody);
    } catch (e) {
      // Keep as buffer if not JSON
    }
    next();
  });
};

// Razorpay webhook endpoint
// POST /api/webhooks/razorpay
router.post('/razorpay', rawBodyBuffer, handleRazorpayWebhook);

// Stripe webhook endpoint
// POST /api/webhooks/stripe
router.post('/stripe', rawBodyBuffer, handleStripeWebhook);

/**
 * Health check endpoint for webhooks
 * GET /api/webhooks/health
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Webhook service is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
