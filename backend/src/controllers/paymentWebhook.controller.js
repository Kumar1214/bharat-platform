/**
 * Payment Webhooks Controller
 *
 * SECURITY CRITICAL: Handles payment gateway webhooks (Razorpay, Stripe)
 * All payment status updates MUST go through here - NEVER trust client-side payment updates
 *
 * Uses credentials from database (encrypted) with fallback to environment variables
 */

const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const Order = require('../models/Order');
const logger = require('../utils/logger');
const credentialsLoader = require('../services/credentialsLoader');
const Razorpay = require('razorpay');

// Initialize Razorpay with credentials from database
let razorpayInstance = null;

const getRazorpayInstance = async () => {
  if (!razorpayInstance) {
    const keyId = await credentialsLoader.get('RAZORPAY_KEY_ID');
    const keySecret = await credentialsLoader.get('RAZORPAY_KEY_SECRET');

    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials not configured');
    }

    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
  }
  return razorpayInstance;
};

// ✅ IDEMPOTENCY: Track processed webhook events to prevent duplicate processing
const processedEvents = new Map(); // In production, use Redis with TTL
const EVENT_TTL_SECONDS = 24 * 60 * 60; // 24 hours

/**
 * Check if event was already processed (idempotency)
 */
const isEventProcessed = (eventId) => {
  return processedEvents.has(eventId);
};

/**
 * Mark event as processed
 */
const markEventProcessed = (eventId) => {
  processedEvents.set(eventId, Date.now());
  // Clean up old entries periodically
  if (processedEvents.size > 1000) {
    const now = Date.now();
    for (const [key, timestamp] of processedEvents) {
      if (now - timestamp > EVENT_TTL_SECONDS * 1000) {
        processedEvents.delete(key);
      }
    }
  }
};

/**
 * Verify Razorpay webhook signature
 */
const verifyRazorpaySignature = async (payload, signature) => {
  try {
    const webhookSecret = await credentialsLoader.get('RAZORPAY_WEBHOOK_SECRET');

    if (!webhookSecret) {
      logger.warn('[Razorpay] Webhook secret not configured');
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    logger.error(`[Razorpay] Signature verification error: ${error.message}`);
    return false;
  }
};

/**
 * Verify Stripe webhook signature
 */
const verifyStripeSignature = async (payload, signature) => {
  try {
    const webhookSecret = await credentialsLoader.get('STRIPE_WEBHOOK_SECRET');

    if (!webhookSecret) {
      logger.warn('[Stripe] Webhook secret not configured');
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(payload, 'utf8')
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    logger.error(`[Stripe] Signature verification error: ${error.message}`);
    return false;
  }
};

// @desc    Handle Razorpay webhook
// @route   POST /api/webhooks/razorpay
// @access  Public (signature verified)
exports.handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const eventBody = req.body;

  logger.info(`[Razorpay Webhook] Received event: ${eventBody.event}`);

  // Verify webhook signature
  const isValidSignature = await verifyRazorpaySignature(eventBody, signature);

  if (!isValidSignature) {
    logger.warn('[Razorpay Webhook] Invalid signature');
    return res.status(400).json({
      success: false,
      message: 'Invalid webhook signature'
    });
  }

  logger.info('[Razorpay Webhook] Signature verified');

  // ✅ IDEMPOTENCY: Check if event was already processed
  const eventId = eventBody.payload?.payment?.entity?.id || eventBody.event;
  if (eventId && isEventProcessed(eventId)) {
    logger.info(`[Razorpay] Duplicate event ${eventId} - skipping`);
    return res.json({
      success: true,
      message: 'Event already processed'
    });
  }

  // Handle different event types
  switch (eventBody.event) {
    case 'payment.captured':
      await handlePaymentCaptured(eventBody.payload);
      break;

    case 'payment.failed':
      await handlePaymentFailed(eventBody.payload);
      break;

    default:
      logger.info(`[Razorpay Webhook] Event type '${eventBody.event}' ignored`);
  }

  // ✅ Mark event as processed
  if (eventId) {
    markEventProcessed(eventId);
  }

  res.json({
    success: true,
    message: 'Webhook processed successfully'
  });
});

// @desc    Handle Stripe webhook
// @route   POST /api/webhooks/stripe
// @access  Public (signature verified)
exports.handleStripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const rawBody = req.rawBody || JSON.stringify(req.body);
  const eventBody = req.body;

  logger.info(`[Stripe Webhook] Received event: ${eventBody.type}`);

  // ✅ STRIPE SIGNATURE VERIFICATION (from database)
  const isValidSignature = await verifyStripeSignature(rawBody, signature);

  if (!isValidSignature) {
    logger.warn(`[Stripe] Invalid signature from ${req.ip}`);
    return res.status(401).json({
      success: false,
      message: 'Invalid webhook signature'
    });
  }

  // ✅ IDEMPOTENCY: Check if event was already processed
  const eventId = eventBody.id || eventBody.data?.object?.id;
  if (eventId && isEventProcessed(eventId)) {
    logger.info(`[Stripe] Duplicate event ${eventId} - skipping`);
    return res.json({
      success: true,
      message: 'Event already processed'
    });
  }

  // Handle different event types
  switch (eventBody.type) {
    case 'checkout.session.completed':
      await handleStripeCheckoutCompleted(eventBody.data.object);
      break;

    case 'payment_intent.succeeded':
      await handleStripePaymentSucceeded(eventBody.data.object);
      break;

    case 'payment_intent.payment_failed':
      await handleStripePaymentFailed(eventBody.data.object);
      break;

    default:
      logger.info(`[Stripe Webhook] Event type '${eventBody.type}' ignored`);
  }

  // ✅ Mark event as processed
  if (eventId) {
    markEventProcessed(eventId);
  }

  res.json({
    success: true,
    message: 'Webhook processed successfully'
  });
});

/**
 * Handle Razorpay payment.captured event
 */
async function handlePaymentCaptured(payload) {
  const payment = payload.payment?.entity || {};
  const orderId = payment.order_id;
  const paymentId = payment.id;
  const amount = payment.amount / 100; // Convert from paisa to rupees

  logger.info(`[Razorpay] Payment captured: ${paymentId}, Order: ${orderId}, Amount: ₹${amount}`);

  // ✅ PAYMENT AUDIT LOG
  logger.info(`[PAYMENT_AUDIT] {
    event: 'payment.captured',
    gateway: 'razorpay',
    paymentId: '${paymentId}',
    orderId: '${orderId}',
    amount: ${amount},
    currency: '${payment.currency || 'INR'}',
    timestamp: '${new Date().toISOString()}'
  }`);

  // Find order by Razorpay order ID
  const order = await Order.findOne({
    where: {
      paymentResult: {
        id: paymentId
      }
    }
  });

  if (!order) {
    logger.warn(`[Razorpay] Order not found for payment: ${paymentId}`);
    return;
  }

  // Update order payment status
  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = {
    ...order.paymentResult,
    id: paymentId,
    status: 'captured',
    update_time: new Date().toISOString(),
    amount: amount,
    currency: payment.currency || 'INR'
  };

  await order.save();

  logger.info(`[Razorpay] Order ${order.id} marked as paid`);
}

/**
 * Handle Razorpay payment.failed event
 */
async function handlePaymentFailed(payload) {
  const payment = payload.payment?.entity || {};
  const paymentId = payment.id;
  const reason = payment.error_description || 'Unknown error';

  logger.warn(`[Razorpay] Payment failed: ${paymentId}, Reason: ${reason}`);

  // ✅ PAYMENT AUDIT LOG
  logger.warn(`[PAYMENT_AUDIT] {
    event: 'payment.failed',
    gateway: 'razorpay',
    paymentId: '${paymentId}',
    reason: '${reason}',
    timestamp: '${new Date().toISOString()}'
  }`);

  // Find order by payment ID
  const order = await Order.findOne({
    where: {
      paymentResult: {
        id: paymentId
      }
    }
  });

  if (order) {
    order.isPaid = false;
    order.paymentResult = {
      ...order.paymentResult,
      id: paymentId,
      status: 'failed',
      error: reason,
      update_time: new Date().toISOString()
    };

    await order.save();

    logger.info(`[Razorpay] Order ${order.id} marked as payment failed`);
  }
}

/**
 * Handle Stripe checkout.session.completed event
 */
async function handleStripeCheckoutCompleted(session) {
  const orderId = session.id;
  const paymentStatus = session.payment_status;
  const amountTotal = session.amount_total / 100; // Convert from cents

  logger.info(`[Stripe] Checkout completed: ${orderId}, Amount: ${amountTotal}`);

  // ✅ PAYMENT AUDIT LOG
  logger.info(`[PAYMENT_AUDIT] {
    event: 'checkout.session.completed',
    gateway: 'stripe',
    orderId: '${orderId}',
    amount: ${amountTotal},
    currency: '${session.currency || 'USD'}',
    timestamp: '${new Date().toISOString()}'
  }`);

  if (paymentStatus !== 'paid') {
    logger.warn(`[Stripe] Payment status is not 'paid': ${paymentStatus}`);
    return;
  }

  // Find order by Stripe session ID
  const order = await Order.findOne({
    where: {
      paymentResult: {
        id: orderId
      }
    }
  });

  if (!order) {
    logger.warn(`[Stripe] Order not found for session: ${orderId}`);
    return;
  }

  // Update order payment status
  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = {
    ...order.paymentResult,
    id: orderId,
    status: 'completed',
    update_time: new Date().toISOString(),
    amount: amountTotal,
    currency: session.currency || 'USD'
  };

  await order.save();

  logger.info(`[Stripe] Order ${order.id} marked as paid`);
}

/**
 * Handle Stripe payment_intent.succeeded event
 */
async function handleStripePaymentSucceeded(paymentIntent) {
  const paymentId = paymentIntent.id;
  const amount = paymentIntent.amount / 100;

  logger.info(`[Stripe] Payment succeeded: ${paymentId}, Amount: ${amount}`);

  // ✅ PAYMENT AUDIT LOG
  logger.info(`[PAYMENT_AUDIT] {
    event: 'payment_intent.succeeded',
    gateway: 'stripe',
    paymentId: '${paymentId}',
    amount: ${amount},
    currency: '${paymentIntent.currency || 'USD'}',
    timestamp: '${new Date().toISOString()}'
  }`);

  // Find order by payment ID
  const order = await Order.findOne({
    where: {
      paymentResult: {
        id: paymentId
      }
    }
  });

  if (!order) {
    logger.warn(`[Stripe] Order not found for payment: ${paymentId}`);
    return;
  }

  // Update order payment status
  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = {
    ...order.paymentResult,
    id: paymentId,
    status: 'succeeded',
    update_time: new Date().toISOString(),
    amount: amount,
    currency: paymentIntent.currency || 'USD'
  };

  await order.save();

  logger.info(`[Stripe] Order ${order.id} marked as paid`);
}

/**
 * Handle Stripe payment_intent.payment_failed event
 */
async function handleStripePaymentFailed(paymentIntent) {
  const paymentId = paymentIntent.id;
  const lastPaymentError = paymentIntent.last_payment_error?.message || 'Unknown error';

  logger.warn(`[Stripe] Payment failed: ${paymentId}, Error: ${lastPaymentError}`);

  // ✅ PAYMENT AUDIT LOG
  logger.warn(`[PAYMENT_AUDIT] {
    event: 'payment_intent.payment_failed',
    gateway: 'stripe',
    paymentId: '${paymentId}',
    error: '${lastPaymentError}',
    timestamp: '${new Date().toISOString()}'
  }`);

  // Find order by payment ID
  const order = await Order.findOne({
    where: {
      paymentResult: {
        id: paymentId
      }
    }
  });

  if (order) {
    order.isPaid = false;
    order.paymentResult = {
      ...order.paymentResult,
      id: paymentId,
      status: 'failed',
      error: lastPaymentError,
      update_time: new Date().toISOString()
    };

    await order.save();

    logger.info(`[Stripe] Order ${order.id} marked as payment failed`);
  }
}
