import bcrypt from 'bcryptjs';
import validator from 'validator';
import { Request } from 'express';

// Password hashing utilities
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = parseInt(process.env.SALT_ROUNDS || '10', 10);
  return await bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

// Input sanitization utilities
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: urls
    .replace(/vbscript:/gi, '') // Remove vbscript: urls
    .replace(/onload=/gi, '') // Remove onload attributes
    .trim();
};

// Email validation utility
export const isValidEmail = (email: string): boolean => {
  return validator.isEmail(email);
};

// Strong password validation utility
export const isValidPassword = (password: string): boolean => {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return strongPasswordRegex.test(password);
};

// Validate and sanitize user data
export const validateUserData = (userData: {
  email: string;
  password: string;
  name?: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Validate email
  if (!userData.email || !isValidEmail(userData.email)) {
    errors.push('Valid email is required');
  }

  // Validate password
  if (!userData.password || !isValidPassword(userData.password)) {
    errors.push('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
  }

  // Validate name if provided
  if (userData.name) {
    const sanitized = sanitizeInput(userData.name);
    if (sanitized.length < 2 || sanitized.length > 100) {
      errors.push('Name must be between 2 and 100 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Sanitize user input in request
export const sanitizeRequest = (req: Request): void => {
  // Sanitize body
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeInput(req.body[key]);
      }
    }
  }

  // Sanitize query parameters
  if (req.query) {
    for (const key in req.query) {
      if (typeof req.query[key] === 'string') {
        req.query[key] = sanitizeInput(req.query[key]);
      }
    }
  }

  // Sanitize URL parameters
  if (req.params) {
    for (const key in req.params) {
      if (typeof req.params[key] === 'string') {
        req.params[key] = sanitizeInput(req.params[key]);
      }
    }
  }
};

// Check for SQL injection patterns
export const hasSqlInjectionAttempt = (input: string): boolean => {
  if (typeof input !== 'string') return false;
  
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
    /(;|--|\/\*|\*\/|xp_|sp_|sysobjects|syscolumns)/gi,
    /('|")\s*(OR|AND)\s*('|")/gi
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
};

// Validate request for potential threats
export const validateRequestSafety = (req: Request): { isSafe: boolean; threats: string[] } => {
  const threats: string[] = [];
  
  // Check for SQL injection in body
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string' && hasSqlInjectionAttempt(req.body[key])) {
        threats.push(`SQL injection attempt in field: ${key}`);
      }
    }
  }

  // Check for SQL injection in query
  if (req.query) {
    for (const key in req.query) {
      if (typeof req.query[key] === 'string' && hasSqlInjectionAttempt(req.query[key])) {
        threats.push(`SQL injection attempt in query param: ${key}`);
      }
    }
  }

  // Check for SQL injection in params
  if (req.params) {
    for (const key in req.params) {
      if (typeof req.params[key] === 'string' && hasSqlInjectionAttempt(req.params[key])) {
        threats.push(`SQL injection attempt in URL param: ${key}`);
      }
    }
  }

  return {
    isSafe: threats.length === 0,
    threats
  };
};

// Generate secure random token
export const generateSecureToken = (length: number = 32): string => {
  const crypto = require('crypto');
  return crypto.randomBytes(length).toString('hex');
};

// Validate JWT token format
export const isValidJwtFormat = (token: string): boolean => {
  if (!token) return false;
  
  // JWT has 3 parts separated by dots
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  // Each part should be base64url encoded
  const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;
  return jwtRegex.test(token);
};