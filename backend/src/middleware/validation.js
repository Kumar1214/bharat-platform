const { body, param, query, validationResult } = require('express-validator');

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const extractedErrors = [];
    errors.array().map(err => extractedErrors.push({ [err.param]: err.msg }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors
    });
  };
};

// Common validation schemas
const userValidations = {
  register: [
    body('firstName')
      .trim()
      .isLength({ min: 2, max: 30 })
      .withMessage('First name must be between 2 and 30 characters'),
    body('lastName')
      .trim()
      .isLength({ min: 2, max: 30 })
      .withMessage('Last name must be between 2 and 30 characters'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number')
  ],
  
  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  
  updateProfile: [
    body('firstName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 30 })
      .withMessage('First name must be between 2 and 30 characters'),
    body('lastName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 30 })
      .withMessage('Last name must be between 2 and 30 characters'),
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number')
  ]
};

const productValidations = {
  create: [
    body('name')
      .trim()
      .isLength({ min: 3, max: 255 })
      .withMessage('Product name must be between 3 and 255 characters'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 5000 })
      .withMessage('Description must not exceed 5000 characters'),
    body('sku')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('SKU must be between 1 and 100 characters')
  ],
  
  update: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 3, max: 255 })
      .withMessage('Product name must be between 3 and 255 characters'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 5000 })
      .withMessage('Description must not exceed 5000 characters'),
    body('sku')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('SKU must be between 1 and 100 characters')
  ]
};

const courseValidations = {
  create: [
    body('title')
      .trim()
      .isLength({ min: 5, max: 255 })
      .withMessage('Course title must be between 5 and 255 characters'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Description must not exceed 10000 characters'),
    body('level')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced', 'all_levels'])
      .withMessage('Level must be one of: beginner, intermediate, advanced, all_levels')
  ],
  
  update: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 255 })
      .withMessage('Course title must be between 5 and 255 characters'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 10000 })
      .withMessage('Description must not exceed 10000 characters'),
    body('level')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced', 'all_levels'])
      .withMessage('Level must be one of: beginner, intermediate, advanced, all_levels')
  ]
};

// Order validation schemas
const orderValidations = {
  create: [
    body('items')
      .isArray({ min: 1 })
      .withMessage('Order must have at least one item'),
    body('shippingAddress')
      .notEmpty()
      .withMessage('Shipping address is required'),
    body('paymentMethod')
      .isIn(['razorpay', 'stripe', 'cod', 'upi', 'bank_transfer'])
      .withMessage('Invalid payment method')
  ],
  
  updateStatus: [
    body('status')
      .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
      .withMessage('Invalid order status')
  ]
};

// Exam validation schemas
const examValidations = {
  create: [
    body('title')
      .trim()
      .isLength({ min: 3, max: 255 })
      .withMessage('Exam title must be between 3 and 255 characters'),
    body('duration')
      .isInt({ min: 1, max: 180 })
      .withMessage('Duration must be between 1 and 180 minutes'),
    body('passingMarks')
      .isInt({ min: 0, max: 100 })
      .withMessage('Passing marks must be between 0 and 100'),
    body('price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number')
  ],
  
  update: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 255 })
      .withMessage('Exam title must be between 3 and 255 characters'),
    body('duration')
      .optional()
      .isInt({ min: 1, max: 180 })
      .withMessage('Duration must be between 1 and 180 minutes'),
    body('passingMarks')
      .optional()
      .isInt({ min: 0, max: 100 })
      .withMessage('Passing marks must be between 0 and 100')
  ]
};

// Payment validation schemas
const paymentValidations = {
  createOrder: [
    body('amount')
      .isFloat({ min: 1 })
      .withMessage('Amount must be at least 1'),
    body('currency')
      .optional()
      .isIn(['INR', 'USD', 'EUR'])
      .withMessage('Currency must be INR, USD, or EUR'),
    body('receipt')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Receipt must not exceed 100 characters')
  ],
  
  verifyPayment: [
    body('razorpayOrderId')
      .notEmpty()
      .withMessage('Razorpay order ID is required'),
    body('razorpayPaymentId')
      .notEmpty()
      .withMessage('Razorpay payment ID is required'),
    body('razorpaySignature')
      .notEmpty()
      .withMessage('Razorpay signature is required')
  ]
};

// Common ID parameter validation
const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
];

// Pagination validation
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

module.exports = {
  validate,
  userValidations,
  productValidations,
  courseValidations,
  orderValidations,
  examValidations,
  paymentValidations,
  idParamValidation,
  paginationValidation
};