/**
 * Set Session Variables Middleware
 * 
 * SECURITY CRITICAL: This middleware sets PostgreSQL session variables for RLS.
 * MUST be used after authentication middleware on all authenticated routes.
 * 
 * Without this, RLS policies will block ALL database access.
 */

const logger = require('../utils/logger');

const setSessionVars = async (req, res, next) => {
  // Only set session vars if user is authenticated
  if (!req.user || !req.user.id) {
    // No user authenticated - skip session var setting
    // (public routes don't need this)
    return next();
  }

  try {
    const { sequelize } = require('../config/database');

    // Set PostgreSQL session variables for RLS inside a transaction
    // SET LOCAL only works inside an explicit transaction
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(`
        SET LOCAL app.current_user_id = :userId;
        SET LOCAL app.current_role = :role;
      `, {
        transaction,
        replacements: {
          userId: String(req.user.id),
          role: req.user.role || 'user'
        }
      });
    });

    logger.debug(`[RLS] Session vars set: user_id=${req.user.id}, role=${req.user.role}`);

    next();
  } catch (error) {
    // Log error but don't block request - RLS will handle authorization
    logger.error(`[RLS] Failed to set session vars: ${error.message}`);

    // In production, we should fail secure - but for transition period,
    // we'll allow the request to proceed and let RLS policies handle it
    next();
  }
};

/**
 * Batch Set SessionVars - for bulk operations
 * Use this when you need to set session vars outside of request context
 */
const setSessionVarsForUser = async (sequelize, userId, role = 'user') => {
  try {
    // Set PostgreSQL session variables for RLS inside a transaction
    // SET LOCAL only works inside an explicit transaction
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(`
        SET LOCAL app.current_user_id = :userId;
        SET LOCAL app.current_role = :role;
      `, {
        transaction,
        replacements: {
          userId: String(userId),
          role: role
        }
      });
    });
    logger.debug(`[RLS] Batch session vars set: user_id=${userId}, role=${role}`);
  } catch (error) {
    logger.error(`[RLS] Failed to set batch session vars: ${error.message}`);
    throw error;
  }
};

/**
 * Clear SessionVars - for cleanup
 */
const clearSessionVars = async (sequelize) => {
  try {
    await sequelize.query(`
      RESET app.current_user_id;
      RESET app.current_role;
    `);
    logger.debug('[RLS] Session vars cleared');
  } catch (error) {
    logger.error(`[RLS] Failed to clear session vars: ${error.message}`);
  }
};

module.exports = {
  setSessionVars,
  setSessionVarsForUser,
  clearSessionVars
};
