import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import redisClient from '../config/redis';
import hpp from 'hpp';

// Rate limiting for login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: string[]) => redisClient.call(...args),
  }),
  message: 'Too many login attempts, please try again after 15 minutes'
});

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: string[]) => redisClient.call(...args),
  }),
  message: 'Too many requests, please try again later'
});

// Sanitize data
const sanitizeData = () => {
  return [
    // NoSQL injection protection is less relevant for SQL, but if needed, use other libs
    hpp() // Prevent HTTP parameter pollution
  ];
};

export { loginLimiter, apiLimiter, sanitizeData };