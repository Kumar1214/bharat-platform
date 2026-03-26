/**
 * Enhanced Security Middleware (Strict Mode)
 * Re-enabled helmet, rate limits, xss sanitization, and strict CORS.
 */

const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const redisClient = require('../shared/config/redis');
const { xss } = require('express-xss-sanitizer');
const logger = require('../utils/logger');

// ============================================================================
// 1. SECURITY HEADERS (Helmet + CSP)
// ============================================================================
const configureHelmet = () => {
  return helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://maps.googleapis.com", "https://checkout.razorpay.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: ["'self'", "data:", "blob:", "https://maps.gstatic.com", "https://maps.googleapis.com", "https://firebasestorage.googleapis.com", "https://storage.googleapis.com"],
        connectSrc: ["'self'", "https://maps.googleapis.com", "https://firebasestorage.googleapis.com", "https://identitytoolkit.googleapis.com", "https://securetoken.googleapis.com", "https://checkout.razorpay.com", "https://api.bharatworld.org"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        frameSrc: ["'self'", "https://checkout.razorpay.com", "https://www.google.com/maps/embed/"]
      }
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  });
};

// ============================================================================
// 2. RATE LIMITING
// ============================================================================

// Check if Redis is available
const isRedisReady = () => {
  try {
    const redisClient = require('../shared/config/redis');
    // If it's the mock, it doesn't have a status property but is ready
    if (redisClient && redisClient.constructor && (redisClient.constructor.name === 'RedisMock' || redisClient.constructor.name === 'Object')) {
        return true;
    }
    // Real Redis client
    return redisClient && redisClient.status === 'ready';
  } catch (error) {
    return false;
  }
};

// SECURITY: In production, Redis is REQUIRED for rate limiting
// Memory-based rate limiting is insecure (not shared across instances, resets on restart)
const createRateLimitStore = (prefix) => {
  const redisAvailable = isRedisReady();

  if (process.env.NODE_ENV === 'production' && !redisAvailable) {
    logger.error(`🔴 CRITICAL: Redis not available for ${prefix} limiter in production.`);
  }

  return redisAvailable
    ? new RedisStore({ 
        sendCommand: (...args) => require('../shared/config/redis').call(...args),
        prefix: `rl:${prefix}:`
      })
    : undefined;
};

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRateLimitStore('global'),
  validate: { trustProxy: false },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: '{"success": false, "message": "Too many login attempts from this IP, please try again after 15 minutes."}',
  standardHeaders: true,
  legacyHeaders: false,
  store: createRateLimitStore('auth'),
  validate: { trustProxy: false },
});

const sensitiveLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: '{"success": false, "message": "Too many requests for this restricted endpoint, please try again later."}',
  standardHeaders: true,
  legacyHeaders: false,
  store: createRateLimitStore('sensitive'),
  validate: { trustProxy: false },
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: '{"success": false, "message": "Too many upload requests, please try again later."}',
  standardHeaders: true,
  legacyHeaders: false,
  store: createRateLimitStore('upload'),
  validate: { trustProxy: false },
});

// ============================================================================
// 3. INPUT SANITIZATION
// ============================================================================
const sanitizeInput = xss({
  allowedKeys: ['password', 'newPassword', 'oldPassword', 'confirmPassword', 'token', 'refreshToken']
});

// ============================================================================
// 4. CORS CONFIGURATION (Strict)
// ============================================================================
const configureCors = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const validOrigins = isProduction ?
    [
      'https://bharatworld.org',
      'https://www.bharatworld.org',
      'https://bharatworld.com',
      'https://www.bharatworld.com'
    ] :
    [
      'http://localhost:5173',
      'http://localhost:5175',
      'http://localhost:5001',
      '*' // Postman fallback in dev only
    ];

  logger.info(`CORS Strict Policy starting. Allowed Origins: ${validOrigins.join(', ')}`);

  return cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, server-to-server) IF explicitly allowed by route, 
      // but for standard CORS check we allow it to pass to the controller payload validation
      if (!origin) return callback(null, true);

      // Dev fallback wildcard
      if (!isProduction && validOrigins.includes('*')) {
        return callback(null, true);
      }

      if (validOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Regex check for bharatworld subdomains in prod (.org and .com)
      if (isProduction && /^https?:\/\/([a-z0-9-]+\.)?bharatworld\.(org|com)$/.test(origin)) {
        return callback(null, true);
      }

      console.warn(`[SECURITY] CORS BLOCKED Origin: ${origin}`);
      return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    maxAge: 86400 // 24 hours
  });
};

const dummyMiddleware = (req, res, next) => next();

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  configureHelmet,
  configureCors,
  authLimiter,
  globalLimiter,
  sensitiveLimiter,
  uploadLimiter,
  sanitizeInput,

  // Stubs for future/currently unused middlewares keeping the API compatible
  speedLimiter: dummyMiddleware,
  userAgentFilter: dummyMiddleware,
  recaptchaVerify: dummyMiddleware,
  handleValidationErrors: dummyMiddleware,
  validators: {}
};
