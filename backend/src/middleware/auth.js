/**
 * Enhanced Authentication Middleware
 * Implements JWT authentication with secure cookies, password security, and account protection
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../modules/identity/User');
const redisClient = require('../shared/config/redis');
const logger = require('../utils/logger');

// Configuration constants
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || '30d';
const BCRYPT_ROUNDS = 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// Brute-force protection prefix
const LOCKOUT_PREFIX = 'auth:lockout:';
const BLACKLIST_PREFIX = 'jwt:blacklist:';

/**
 * Generate JWT Access Token
 */
const generateAccessToken = (userId, role) => {
  // SECURITY: JWT_SECRET must be set in environment - no fallbacks allowed
  if (!process.env.JWT_SECRET) {
    throw new Error('FATAL: JWT_SECRET environment variable is not set. Set it in .env before starting the server.');
  }
  return jwt.sign(
    { id: userId, role, type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
};

/**
 * Generate JWT Refresh Token
 */
const generateRefreshToken = (userId) => {
  // SECURITY: JWT_REFRESH_SECRET must be set in environment - no fallbacks allowed
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('FATAL: JWT_REFRESH_SECRET environment variable is not set. Set it in .env before starting the server.');
  }
  return jwt.sign(
    { id: userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRE }
  );
};

/**
 * Generate both access and refresh tokens
 */
const generateTokens = (userId, role) => {
  const accessToken = generateAccessToken(userId, role);
  const refreshToken = generateRefreshToken(userId);
  return { accessToken, refreshToken };
};

/**
 * Hash password with bcrypt (12+ rounds)
 */
const hashPassword = async (password) => {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
};

/**
 * Verify password
 */
const verifyPassword = async (candidatePassword, hashedPassword) => {
  return bcrypt.compare(candidatePassword, hashedPassword);
};

/**
 * Check and handle login attempts via Valkey
 */
const checkLoginAttempts = async (email) => {
  try {
    const count = await redisClient.get(`${LOCKOUT_PREFIX}${email}`);
    if (!count) return { locked: false, attempts: 0 };

    const attemptCount = parseInt(count);
    if (attemptCount >= MAX_LOGIN_ATTEMPTS) {
      // Get TTL to show remaining time
      const ttl = await redisClient.ttl(`${LOCKOUT_PREFIX}${email}`);
      return {
        locked: true,
        remainingTime: Math.ceil(ttl / 60),
        attempts: attemptCount
      };
    }

    return { locked: false, attempts: attemptCount };
  } catch (error) {
    logger.warn('[Auth] Lockout check failed, failing safe (unlocked)');
    return { locked: false, attempts: 0 };
  }
};

/**
 * Record login attempt in Valkey
 */
const recordLoginAttempt = async (email, success) => {
  const key = `${LOCKOUT_PREFIX}${email}`;
  try {
    if (success) {
      await redisClient.del(key);
      return true;
    }

    const count = await redisClient.incr(key);
    if (count === 1) {
      await redisClient.expire(key, LOCKOUT_DURATION / 1000);
    }
    return count < MAX_LOGIN_ATTEMPTS;
  } catch (error) {
    logger.warn('[Auth] Failed to record login attempt in Valkey');
    return true; // Fail safe
  }
};

/**
 * Blacklist a token
 */
const blacklistToken = async (token, expiresInSeconds) => {
  try {
    await redisClient.setex(`${BLACKLIST_PREFIX}${token}`, expiresInSeconds, 'revoked');
    return true;
  } catch (error) {
    logger.error('[Auth] Token blacklisting failed');
    return false;
  }
};

/**
 * Check if token is blacklisted
 */
const isTokenBlacklisted = async (token) => {
  try {
    const result = await redisClient.get(`${BLACKLIST_PREFIX}${token}`);
    return !!result;
  } catch (error) {
    return false; // Fail safe (assume not blacklisted)
  }
};

/**
 * Protect routes - Authentication middleware
 */
const protect = async (req, res, next) => {
  let token;
  let tokenSource = '';

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    tokenSource = 'header';
  }

  // Check for token in cookies (more secure)
  if (!token && req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
    tokenSource = 'cookie';
  }

  if (!token) {
    logger.warn(`Authentication failed: No token provided from ${req.ip}`);
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
      code: 'NO_TOKEN'
    });
  }

  // Check Valkey Blacklist
  if (await isTokenBlacklisted(token)) {
    return res.status(401).json({
      success: false,
      message: 'Token has been revoked. Please log in again.',
      code: 'TOKEN_REVOKED'
    });
  }

  try {
    // Verify token - require JWT_SECRET
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET not configured');
    }
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Get user from database
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      logger.warn(`Authentication failed: User not found for token from ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Check if user account is active
    if (user.status !== 'active') {
      logger.warn(`Authentication failed: Inactive user ${user.email} attempted access from ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'Account is inactive. Please contact support.',
        code: 'ACCOUNT_INACTIVE',
        status: user.status
      });
    }

    // Check if token type is access (not refresh)
    if (decoded.type && decoded.type !== 'access') {
      logger.warn(`Authentication failed: Invalid token type from ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid token type',
        code: 'INVALID_TOKEN_TYPE'
      });
    }

    // Attach user to request
    req.user = user;
    req.tokenSource = tokenSource;

    logger.debug(`User ${user.email} authenticated via ${tokenSource}`);

    // ✅ FIX 2: Validate session from JWT (BLOCK if invalid)
    try {
      const SessionRegistry = require('../services/SessionRegistry');

      // Extract sessionId from decoded token
      if (decoded.sessionId) {
        const sessionValidation = await SessionRegistry.validateSession(decoded.sessionId, user.id);

        if (!sessionValidation.valid) {
          logger.warn(`Session validation failed for user ${user.email}: ${sessionValidation.reason}`);
          // ✅ BLOCK access - don't allow bypass
          return res.status(401).json({
            success: false,
            message: sessionValidation.reason,
            code: 'SESSION_INVALID'
          });
        }

        req.session = sessionValidation.session;

        // Update activity (non-blocking)
        SessionRegistry.updateActivity(decoded.sessionId, user.id).catch(err => {
          logger.error(`[Auth] Failed to update session activity: ${err.message}`);
        });
      }
    } catch (err) {
      logger.error(`[Auth] Session registry error: ${err.message}`);

      // ✅ FIX 7: Graceful degradation
      if (process.env.STRICT_SESSION_VALIDATION === 'true') {
        return res.status(503).json({
          success: false,
          message: 'Session service unavailable',
          code: 'SERVICE_UNAVAILABLE'
        });
      }
      // Allow access in non-strict mode (legacy compatibility)
    }

    // Set PostgreSQL session variables for RLS (SECURITY CRITICAL)
    try {
      const { setSessionVars } = require('./setSessionVars');
      await setSessionVars(req, res, () => { }); // Call but don't wait for next()
    } catch (err) {
      logger.error(`[Auth] Failed to set RLS session vars: ${err.message}`);
      // Don't fail auth if RLS vars fail - RLS policies will handle authorization
    }

    next();
  } catch (error) {
    logger.error(`Authentication error: ${error.message} from ${req.ip}`);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Not authorized, token verification failed',
      code: 'TOKEN_VERIFICATION_FAILED'
    });
  }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (token) {
    try {
      // Verify token - require JWT_SECRET
      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET not configured');
      }
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });

      if (user && user.status === 'active') {
        req.user = user;
      }
    } catch (error) {
      // Ignore errors for optional auth
      logger.debug(`Optional auth failed: ${error.message}`);
    }
  }

  next();
};

/**
 * Grant access to specific roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user not authenticated',
        code: 'NOT_AUTHENTICATED'
      });
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(`Authorization failed: User ${req.user.email} with role ${req.user.role} attempted to access resource requiring roles: ${roles.join(', ')}`);
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this resource`,
        code: 'FORBIDDEN',
        requiredRoles: roles
      });
    }

    next();
  };
};

/**
 * Check if user is email verified
 */
const isEmailVerified = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated',
      code: 'NOT_AUTHENTICATED'
    });
  }

  if (!req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Email verification required',
      code: 'EMAIL_NOT_VERIFIED'
    });
  }

  next();
};

/**
 * Check if user is phone verified
 */
const isPhoneVerified = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated',
      code: 'NOT_AUTHENTICATED'
    });
  }

  if (!req.user.phoneVerified) {
    return res.status(403).json({
      success: false,
      message: 'Phone verification required',
      code: 'PHONE_NOT_VERIFIED'
    });
  }

  next();
};

/**
 * Verify refresh token and generate new access token
 */
const refreshTokenHandler = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: 'Refresh token required',
      code: 'NO_REFRESH_TOKEN'
    });
  }

  try {
    // Verify refresh token - require JWT_REFRESH_SECRET
    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET not configured');
    }
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type',
        code: 'INVALID_TOKEN_TYPE'
      });
    }

    const user = await User.findByPk(decoded.id);

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
        code: 'USER_INVALID'
      });
    }

    // Generate new tokens
    const tokens = generateTokens(user.id, user.role);

    logger.info(`Token refreshed for user ${user.email}`);

    res.json({
      success: true,
      data: {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    logger.error(`Token refresh failed: ${error.message}`);
    return res.status(401).json({
      success: false,
      message: 'Invalid refresh token',
      code: 'INVALID_REFRESH_TOKEN'
    });
  }
};

/**
 * Set secure cookies
 */
const setAuthCookies = (res, accessToken, refreshToken) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
  };

  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  });
};

/**
 * Clear auth cookies
 */
const clearAuthCookies = (res) => {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokens,
  hashPassword,
  verifyPassword,
  checkLoginAttempts,
  recordLoginAttempt,
  protect,
  optionalAuth,
  authorize,
  isEmailVerified,
  isPhoneVerified,
  refreshTokenHandler,
  setAuthCookies,
  clearAuthCookies,
  blacklistToken,
  isTokenBlacklisted,
  BCRYPT_ROUNDS,
  MAX_LOGIN_ATTEMPTS,
  LOCKOUT_DURATION
};
