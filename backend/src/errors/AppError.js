/**
 * AppError - Centralized error handling class
 * Standardizes error responses across the application
 */

class AppError extends Error {
  constructor(message, statusCode, errorCode = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.errorCode = errorCode;
    this.isOperational = true;

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Create a 400 Bad Request error
   */
  static badRequest(message, errorCode = 'BAD_REQUEST') {
    return new AppError(message, 400, errorCode);
  }

  /**
   * Create a 401 Unauthorized error
   */
  static unauthorized(message = 'Unauthorized access', errorCode = 'UNAUTHORIZED') {
    return new AppError(message, 401, errorCode);
  }

  /**
   * Create a 403 Forbidden error
   */
  static forbidden(message = 'Access forbidden', errorCode = 'FORBIDDEN') {
    return new AppError(message, 403, errorCode);
  }

  /**
   * Create a 404 Not Found error
   */
  static notFound(message = 'Resource not found', errorCode = 'NOT_FOUND') {
    return new AppError(message, 404, errorCode);
  }

  /**
   * Create a 409 Conflict error
   */
  static conflict(message, errorCode = 'CONFLICT') {
    return new AppError(message, 409, errorCode);
  }

  /**
   * Create a 422 Unprocessable Entity error
   */
  static unprocessable(message, errorCode = 'VALIDATION_ERROR') {
    return new AppError(message, 422, errorCode);
  }

  /**
   * Create a 429 Too Many Requests error
   */
  static tooManyRequests(message = 'Too many requests', errorCode = 'RATE_LIMITED') {
    return new AppError(message, 429, errorCode);
  }

  /**
   * Create a 500 Internal Server Error error
   */
  static internal(message = 'Internal server error', errorCode = 'INTERNAL_ERROR') {
    return new AppError(message, 500, errorCode);
  }

  /**
   * Create a 503 Service Unavailable error
   */
  static serviceUnavailable(message = 'Service unavailable', errorCode = 'SERVICE_UNAVAILABLE') {
    return new AppError(message, 503, errorCode);
  }

  /**
   * Convert to JSON response format
   */
  toJSON() {
    const response = {
      success: false,
      message: this.message
    };

    // Include error code in development or for operational errors
    if (this.errorCode) {
      response.errorCode = this.errorCode;
    }

    // Include stack trace only in development
    if (process.env.NODE_ENV === 'development' && this.stack) {
      response.stack = this.stack;
    }

    return response;
  }
}

module.exports = AppError;
