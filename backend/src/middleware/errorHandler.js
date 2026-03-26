const logger = require('../utils/logger');
const { reportModuleCrash } = require('./sandbox');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error(`${err.name}: ${err.message}\n${err.stack}`);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(e => e.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = err.errors.map(e => e.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // Trigger AI Sandbox Analysis for Unhandled 500 Crashes OR Critical 404s
  const isCriticalPath = req.url.includes('/api/v1') || req.url.includes('/api/admin');
  const is404 = error.statusCode === 404;

  if (req.currentModuleName && (!error.statusCode || (is404 && isCriticalPath))) {
    reportModuleCrash(err, req);

    // Log to Sentinel model as well
    try {
      const SentinelAlert = require('../modules/admin/Sentinel');
      SentinelAlert.create({
        type: 'error',
        source: 'system',
        title: `CRITICAL: Module Crash [${req.currentModuleName}]`,
        message: err.message,
        data: {
          stack: err.stack,
          url: req.url,
          method: req.method,
          module: req.currentModuleName
        }
      }).catch(e => logger.warn('Failed to create Sentinel alert from errorHandler:' + e.message));
    } catch (e) {
      logger.warn('Sentinel model not available in errorHandler');
    }
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : 'We have encountered a critical system issue. Our automated AI diagnostics have notified the engineering team for a hotfix.',
    ...(process.env.NODE_ENV === 'development' && { stack: null }) // Forced safety against stack exposure
  });
};

module.exports = errorHandler;