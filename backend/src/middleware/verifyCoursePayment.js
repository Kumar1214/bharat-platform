/**
 * Verify Course Payment Middleware
 * 
 * SECURITY CRITICAL: This middleware verifies payment before allowing course enrollment.
 * 
 * Flow:
 * 1. Check if course is free (price = 0)
 * 2. If paid, check if user has a completed order (isPaid = true)
 * 3. If paid order exists, allow enrollment
 * 4. If no payment, reject enrollment
 * 
 * Usage: 
 *   router.post('/enroll', protect, verifyCoursePayment, async (req, res) => { ... })
 */

const Course = require('../models/Course');
const Order = require('../modules/marketplace/Order');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

const verifyCoursePayment = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    // Validate courseId is provided
    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required',
        code: 'MISSING_COURSE_ID'
      });
    }

    // Fetch course details
    const course = await Course.findByPk(courseId, {
      attributes: ['id', 'title', 'price', 'discountPrice', 'currency']
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        code: 'COURSE_NOT_FOUND'
      });
    }

    // Determine effective price (discount price if available, else regular price)
    const effectivePrice = course.discountPrice || course.price;
    const priceValue = parseFloat(effectivePrice);

    logger.info(`[Payment Verify] Course: ${course.title}, Price: ${priceValue}, User: ${userId}`);

    // Check if course is FREE
    if (priceValue === 0 || priceValue <= 0) {
      logger.info(`[Payment Verify] Course "${course.title}" is FREE - allowing enrollment`);
      
      // Attach course info to request for the enrollment handler
      req.coursePaymentVerification = {
        courseId: course.id,
        courseTitle: course.title,
        isPaid: false,
        isFree: true,
        price: 0,
        verified: true
      };
      
      return next();
    }

    // Course is PAID - verify payment
    logger.info(`[Payment Verify] Course "${course.title}" is PAID (₹${priceValue}) - checking for completed order`);

    // Search for completed order for this course and user
    const completedOrder = await Order.findOne({
      where: {
        userId: userId,
        isPaid: true
      },
      order: [['paidAt', 'DESC']], // Get most recent paid order
      attributes: ['id', 'userId', 'orderItems', 'isPaid', 'paidAt', 'totalPrice']
    });

    if (!completedOrder) {
      logger.warn(`[Payment Verify] User ${userId} has NO paid orders for course "${course.title}"`);
      
      return res.status(402).json({
        success: false,
        message: 'Payment required for this course',
        code: 'PAYMENT_REQUIRED',
        data: {
          courseId: course.id,
          courseTitle: course.title,
          price: priceValue,
          currency: course.currency,
          paymentUrl: `/api/v1/orders` // Endpoint to create order
        }
      });
    }

    // Check if the order includes this course
    const orderItems = completedOrder.orderItems || [];
    const courseInOrder = orderItems.find(item => {
      // Check if item is a course (type might be 'course' or item has courseId)
      return item.type === 'course' || 
             item.courseId === course.id || 
             item.productId === course.id ||
             (item.name && item.name.toLowerCase().includes(course.title.toLowerCase()));
    });

    if (!courseInOrder) {
      logger.warn(`[Payment Verify] Order ${completedOrder.id} does not include course "${course.title}"`);
      
      return res.status(402).json({
        success: false,
        message: 'No valid payment found for this course',
        code: 'NO_VALID_PAYMENT',
        data: {
          courseId: course.id,
          courseTitle: course.title,
          price: priceValue,
          currency: course.currency,
          existingOrderId: completedOrder.id,
          paymentUrl: `/api/v1/orders`
        }
      });
    }

    // Payment verified successfully
    logger.info(`[Payment Verify] ✅ Payment verified for user ${userId} - course "${course.title}"`);
    
    // Attach verification info to request
    req.coursePaymentVerification = {
      courseId: course.id,
      courseTitle: course.title,
      isPaid: true,
      isFree: false,
      price: priceValue,
      orderId: completedOrder.id,
      paidAt: completedOrder.paidAt,
      verified: true
    };

    next();
  } catch (error) {
    logger.error(`[Payment Verify] Error: ${error.message}`);
    
    return res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      code: 'VERIFICATION_ERROR',
      error: error.message
    });
  }
};

module.exports = verifyCoursePayment;
