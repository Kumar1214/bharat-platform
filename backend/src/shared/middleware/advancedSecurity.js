/**
 * Enterprise-Grade Security Middleware
 * Protection against DDoS, SQL Injection, XSS, CSRF, Brute Force, and other attacks
 */

const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const validator = require('validator');
const crypto = require('crypto');

// 1. Advanced Rate Limiting (DDoS Protection)
const createRateLimiter = (windowMs, max, message) => {
    return rateLimit({
        windowMs,
        max,
        message,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json({
                success: false,
                message,
                retryAfter: Math.ceil(windowMs / 1000)
            });
        }
    });
};

// Strict rate limiting for authentication endpoints
const authLimiter = createRateLimiter(
    15 * 60 * 1000, // 15 minutes
    5, // 5 attempts
    'Too many login attempts. Please try again after 15 minutes.'
);

// API rate limiting
const apiLimiter = createRateLimiter(
    15 * 60 * 1000, // 15 minutes
    1000, // 1000 requests
    'Too many requests from this IP, please try again later.'
);

// Strict limiter for sensitive operations
const strictLimiter = createRateLimiter(
    60 * 60 * 1000, // 1 hour
    10, // 10 attempts
    'Too many attempts. Please try again after 1 hour.'
);

// 2. Speed Limiter (Slow down repeated requests)
const speedLimiter = slowDown({
    windowMs: 15 * 60 * 1000, // 15 minutes
    delayAfter: 100, // Allow 100 requests per 15 minutes
    delayMs: 500, // Add 500ms delay per request after delayAfter
    maxDelayMs: 20000 // Maximum delay of 20 seconds
});

// 3. SQL Injection Prevention
const preventSQLInjection = (req, res, next) => {
    const sqlPatterns = [
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|DECLARE)\b)/gi,
        /(--|;|\/\*|\*\/|xp_|sp_)/gi,
        /('|(\\')|(;)|(--)|(\/\*))/gi
    ];

    const checkForSQLInjection = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                for (let pattern of sqlPatterns) {
                    if (pattern.test(obj[key])) {
                        return true;
                    }
                }
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                if (checkForSQLInjection(obj[key])) {
                    return true;
                }
            }
        }
        return false;
    };

    if (checkForSQLInjection(req.body) || checkForSQLInjection(req.query) || checkForSQLInjection(req.params)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid input detected. Request blocked for security reasons.'
        });
    }

    next();
};

// 4. Advanced Input Validation
const validateInput = (req, res, next) => {
    // Validate email fields
    if (req.body.email && !validator.isEmail(req.body.email)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email format'
        });
    }

    // Validate URLs
    if (req.body.url && !validator.isURL(req.body.url)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid URL format'
        });
    }

    // Sanitize all string inputs
    const sanitizeObject = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = validator.escape(obj[key]);
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                sanitizeObject(obj[key]);
            }
        }
    };

    if (req.body) sanitizeObject(req.body);
    if (req.query) sanitizeObject(req.query);

    next();
};

// 5. CSRF Token Generation and Validation
const generateCSRFToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

const csrfProtection = (req, res, next) => {
    // Skip CSRF for GET requests
    if (req.method === 'GET') {
        return next();
    }

    const token = req.headers['x-csrf-token'] || req.body._csrf;
    const sessionToken = req.session?.csrfToken;

    if (!token || !sessionToken || token !== sessionToken) {
        return res.status(403).json({
            success: false,
            message: 'Invalid CSRF token'
        });
    }

    next();
};

// 6. IP Blocking/Whitelisting
const ipWhitelist = process.env.IP_WHITELIST ? process.env.IP_WHITELIST.split(',') : [];
const ipBlacklist = process.env.IP_BLACKLIST ? process.env.IP_BLACKLIST.split(',') : [];

const ipFilter = (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;

    // Check blacklist
    if (ipBlacklist.includes(clientIP)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied'
        });
    }

    // Check whitelist (if enabled)
    if (ipWhitelist.length > 0 && !ipWhitelist.includes(clientIP)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. IP not whitelisted.'
        });
    }

    next();
};

// 7. Request Size Limiting (Prevent large payload attacks)
const requestSizeLimit = (req, res, next) => {
    const contentLength = parseInt(req.headers['content-length'] || 0);
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (contentLength > maxSize) {
        return res.status(413).json({
            success: false,
            message: 'Request entity too large'
        });
    }

    next();
};

// 8. Security Headers Enhancement
const securityHeaders = (req, res, next) => {
    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');

    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Enable XSS protection
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Strict Transport Security
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

    // Content Security Policy
    res.setHeader('Content-Security-Policy',
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: https:; " +
        "font-src 'self' data:; " +
        "connect-src 'self' https://api.bharatworld.org;"
    );

    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permissions Policy
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
};

// 9. Attack Detection and Logging
const attackLogger = (req, res, next) => {
    const suspiciousPatterns = [
        /\.\.\//g, // Path traversal
        /<script>/gi, // XSS
        /javascript:/gi, // XSS
        /on\w+\s*=/gi, // Event handlers
        /eval\(/gi, // Code injection
        /base64/gi // Encoded payloads
    ];

    const checkSuspicious = (str) => {
        return suspiciousPatterns.some(pattern => pattern.test(str));
    };

    const fullUrl = req.originalUrl || req.url;
    const bodyStr = JSON.stringify(req.body || {});

    if (checkSuspicious(fullUrl) || checkSuspicious(bodyStr)) {
        console.warn(`[SECURITY ALERT] Suspicious request detected from ${req.ip}:`, {
            url: fullUrl,
            method: req.method,
            ip: req.ip,
            userAgent: req.headers['user-agent'],
            timestamp: new Date().toISOString()
        });

        // Log to security monitoring system (file-based for now)
        // TODO: Production: Integrate with Sentry, DataDog, or similar APM
        const securityLog = {
            type: 'SUSPICIOUS_REQUEST',
            timestamp: new Date().toISOString(),
            ip: req.ip,
            url: fullUrl,
            method: req.method,
            userAgent: req.headers['user-agent']
        };
        
        // Write to security log file
        const fs = require('fs');
        const logPath = require('path').join(__dirname, '../../../logs/security.log');
        fs.appendFileSync(logPath, JSON.stringify(securityLog) + '\n');
    }

    next();
};

// 10. Brute Force Protection (Account Lockout)
const bruteForceProtection = new Map();

const checkBruteForce = (identifier) => {
    const now = Date.now();
    const attempts = bruteForceProtection.get(identifier) || { count: 0, firstAttempt: now };

    // Reset after 1 hour
    if (now - attempts.firstAttempt > 60 * 60 * 1000) {
        bruteForceProtection.delete(identifier);
        return false;
    }

    // Block after 5 failed attempts
    if (attempts.count >= 5) {
        return true;
    }

    return false;
};

const recordFailedAttempt = (identifier) => {
    const now = Date.now();
    const attempts = bruteForceProtection.get(identifier) || { count: 0, firstAttempt: now };
    attempts.count++;
    bruteForceProtection.set(identifier, attempts);
};

const resetAttempts = (identifier) => {
    bruteForceProtection.delete(identifier);
};

module.exports = {
    authLimiter,
    apiLimiter,
    strictLimiter,
    speedLimiter,
    preventSQLInjection,
    validateInput,
    generateCSRFToken,
    csrfProtection,
    ipFilter,
    requestSizeLimit,
    securityHeaders,
    attackLogger,
    checkBruteForce,
    recordFailedAttempt,
    resetAttempts,
    mongoSanitize: mongoSanitize(),
    hpp: hpp() // HTTP Parameter Pollution protection
};
