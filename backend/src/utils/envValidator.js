/**
 * Environment Variable Validator
 * 
 * SECURITY CRITICAL: Validates environment variables on server startup
 * Throws error if required variables are missing or contain placeholder values
 */

const isProduction = process.env.NODE_ENV === 'production';

// Placeholder patterns that indicate unconfigured secrets
const PLACEHOLDER_PATTERNS = [
  /your_/i,
  /placeholder/i,
  /change_me/i,
  /replace_me/i,
  /xxx/i,
  /generate_with/i,
  /YOUR_/i,
  /TODO/i
];

/**
 * Validate a single environment variable
 */
function validateVar(name, value, config = {}) {
  const errors = [];
  const warnings = [];
  
  // Check if required
  if (config.required && (!value || value.trim() === '')) {
    errors.push(`${name} is required but not set`);
    return { errors, warnings };
  }
  
  // Skip further validation if not set and not required
  if (!value) {
    return { errors, warnings };
  }
  
  // Check for placeholder values
  const isPlaceholder = PLACEHOLDER_PATTERNS.some(pattern => pattern.test(value));
  if (isPlaceholder) {
    if (config.required || isProduction) {
      errors.push(`${name} contains placeholder value - must be configured`);
    }
  }
  
  // Custom validation
  if (config.validate && typeof config.validate === 'function') {
    const result = config.validate(value);
    if (result !== true) {
      errors.push(typeof result === 'string' ? result : `${name} validation failed`);
    }
  }
  
  // Length checks for secrets
  if (name.includes('SECRET') || name.includes('KEY')) {
    if (value && value.length < 16 && !isPlaceholder) {
      warnings.push(`${name} is less than 16 characters - consider using a longer value`);
    }
  }
  
  return { errors, warnings };
}

/**
 * Main validation function
 * Throws error if validation fails
 */
function validate() {
  const allErrors = [];
  const allWarnings = [];
  
  // Define validation rules
  const rules = {
    // JWT Secrets (CRITICAL)
    JWT_SECRET: {
      required: true,
      validate: (value) => {
        if (value.length < 32) {
          return 'JWT_SECRET must be at least 32 characters (use: openssl rand -hex 64)';
        }
        return true;
      }
    },
    
    JWT_REFRESH_SECRET: {
      required: true,
      validate: (value) => {
        if (value.length < 32) {
          return 'JWT_REFRESH_SECRET must be at least 32 characters';
        }
        return true;
      }
    },
    
    // Database
    DB_PASSWORD: {
      required: true,
      validate: (value) => {
        if (value === 'password' || value === 'postgres') {
          return 'DB_PASSWORD should not be a default value';
        }
        return true;
      }
    },
    
    // Payment Gateways (now loaded from DB)
    RAZORPAY_KEY_ID: {
      required: false,
      validate: (value) => {
        if (value && !value.startsWith('rzp_')) {
          return 'RAZORPAY_KEY_ID must start with "rzp_"';
        }
        return true;
      }
    },
    
    RAZORPAY_KEY_SECRET: {
      required: false,
      validate: (value) => {
        if (value && value.includes('your_')) {
          return 'RAZORPAY_KEY_SECRET contains placeholder value';
        }
        return true;
      }
    },
    
    RAZORPAY_WEBHOOK_SECRET: {
      required: false,
      validate: (value) => {
        if (value && value.includes('your_')) {
          return 'RAZORPAY_WEBHOOK_SECRET contains placeholder value';
        }
        return true;
      }
    },
    
    // Session secrets
    SESSION_SECRET: {
      required: true
    },
    
    COOKIE_SECRET: {
      required: true
    }
  };
  
  // Validate each variable
  for (const [varName, config] of Object.entries(rules)) {
    const value = process.env[varName];
    const result = validateVar(varName, value, config);
    
    allErrors.push(...result.errors);
    allWarnings.push(...result.warnings);
  }
  
  // Additional production checks
  if (isProduction) {
    // Warn if DEBUG is enabled
    if (process.env.DEBUG) {
      allWarnings.push('DEBUG mode enabled in production - may leak sensitive information');
    }
    
    // Warn about weak database password
    const dbPassword = process.env.DB_PASSWORD;
    if (dbPassword && dbPassword.length < 12) {
      allWarnings.push('DB_PASSWORD is less than 12 characters - use a stronger password');
    }
  }
  
  // Report results
  if (allErrors.length > 0) {
    const error = new Error(`Environment validation failed with ${allErrors.length} error(s)`);
    error.name = 'EnvValidationError';
    error.errors = allErrors;
    error.warnings = allWarnings;
    throw error;
  }
  
  // Log warnings but don't fail
  if (allWarnings.length > 0) {
    const logger = require('./logger');
    allWarnings.forEach(warn => logger.warn(`[Env Warning] ${warn}`));
  }
  
  return { success: true, warnings: allWarnings };
}

module.exports = {
  validate,
  validateVar,
  PLACEHOLDER_PATTERNS
};
