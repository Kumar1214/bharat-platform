/**
 * Session Registry Service
 * Manages user sessions with Redis storage for security tracking
 * 
 * Features:
 * - Track all active sessions per user
 * - Store device fingerprint with each session
 * - Enable session revocation
 * - Support concurrent session limits
 */

const crypto = require('crypto');
const redisClient = require('../shared/config/redis');
const logger = require('../utils/logger');

const SESSION_PREFIX = 'session:';
const USER_SESSIONS_PREFIX = 'user:sessions:';
const DEFAULT_MAX_SESSIONS = 5;
const SESSION_EXPIRY_DAYS = 30;

/**
 * Generate a unique session ID
 */
const generateSessionId = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Create a new session for a user
 */
const createSession = async (userId, deviceInfo = {}) => {
  try {
    const sessionId = generateSessionId();
    const now = Date.now();
    const expiresAt = now + (SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    const sessionData = {
      id: sessionId,
      userId,
      // ✅ FIX 6: Store fingerprint hash correctly
      fingerprint: deviceInfo.fingerprint?.fingerprint || deviceInfo.fingerprint || null,
      // Store parsed device info for display
      deviceInfo: {
        browser: deviceInfo.browser || deviceInfo.acceptLanguage || 'Unknown',
        os: deviceInfo.os || 'Unknown',
        device: deviceInfo.device || 'Unknown'
      },
      userAgent: deviceInfo.userAgent || null,
      ipAddress: deviceInfo.ip || deviceInfo.ipAddress || null,
      createdAt: now,
      lastActive: now,
      expiresAt,
      isActive: true
    };

    // Store session data
    await redisClient.setex(
      `${SESSION_PREFIX}${sessionId}`,
      SESSION_EXPIRY_DAYS * 24 * 60 * 60,
      JSON.stringify(sessionData)
    );

    // Add to user's session list
    await redisClient.sadd(`${USER_SESSIONS_PREFIX}${userId}`, sessionId);

    // Set expiry for the set if not exists
    const ttl = await redisClient.ttl(`${USER_SESSIONS_PREFIX}${userId}`);
    if (ttl === -1) {
      await redisClient.expire(`${USER_SESSIONS_PREFIX}${userId}`, SESSION_EXPIRY_DAYS * 24 * 60 * 60);
    }

    logger.info(`[SessionRegistry] Created session ${sessionId} for user ${userId}`);

    return {
      sessionId,
      expiresAt: new Date(expiresAt).toISOString()
    };
  } catch (error) {
    logger.error(`[SessionRegistry] Error creating session: ${error.message}`);
    throw error;
  }
};

/**
 * Validate a session
 */
const validateSession = async (sessionId, userId) => {
  try {
    const sessionData = await redisClient.get(`${SESSION_PREFIX}${sessionId}`);
    
    if (!sessionData) {
      return { valid: false, reason: 'Session not found' };
    }

    const session = JSON.parse(sessionData);

    // Check if session belongs to user
    if (session.userId !== userId) {
      logger.warn(`[SessionRegistry] Session ${sessionId} user mismatch: expected ${userId}, got ${session.userId}`);
      return { valid: false, reason: 'Session user mismatch' };
    }

    // Check if session is active
    if (!session.isActive) {
      return { valid: false, reason: 'Session is revoked' };
    }

    // Check if expired
    if (Date.now() > session.expiresAt) {
      await revokeSession(sessionId, userId);
      return { valid: false, reason: 'Session expired' };
    }

    // Update last active timestamp
    session.lastActive = Date.now();
    await redisClient.setex(
      `${SESSION_PREFIX}${sessionId}`,
      SESSION_EXPIRY_DAYS * 24 * 60 * 60,
      JSON.stringify(session)
    );

    return { valid: true, session };
  } catch (error) {
    logger.error(`[SessionRegistry] Error validating session: ${error.message}`);
    return { valid: false, reason: 'Validation error' };
  }
};

/**
 * Revoke a single session
 */
const revokeSession = async (sessionId, userId) => {
  try {
    // Get session data first
    const sessionData = await redisClient.get(`${SESSION_PREFIX}${sessionId}`);
    
    if (sessionData) {
      const session = JSON.parse(sessionData);
      
      // Verify ownership
      if (session.userId !== userId) {
        logger.warn(`[SessionRegistry] Cannot revoke session ${sessionId} - user mismatch`);
        return false;
      }

      // Mark as inactive
      session.isActive = false;
      session.revokedAt = Date.now();
      
      // Store revoked session briefly for audit
      await redisClient.setex(
        `${SESSION_PREFIX}${sessionId}:revoked`,
        7 * 24 * 60 * 60, // Keep for 7 days
        JSON.stringify(session)
      );

      // Remove from active sessions
      await redisClient.del(`${SESSION_PREFIX}${sessionId}`);
      await redisClient.srem(`${USER_SESSIONS_PREFIX}${userId}`, sessionId);

      logger.info(`[SessionRegistry] Revoked session ${sessionId} for user ${userId}`);
    }

    return true;
  } catch (error) {
    logger.error(`[SessionRegistry] Error revoking session: ${error.message}`);
    return false;
  }
};

/**
 * Revoke all sessions for a user (except current)
 */
const revokeAllSessions = async (userId, exceptSessionId = null) => {
  try {
    const sessions = await redisClient.smembers(`${USER_SESSIONS_PREFIX}${userId}`);
    
    let revokedCount = 0;
    for (const sessionId of sessions) {
      if (sessionId !== exceptSessionId) {
        const success = await revokeSession(sessionId, userId);
        if (success) revokedCount++;
      }
    }

    logger.info(`[SessionRegistry] Revoked ${revokedCount} sessions for user ${userId}`);
    return revokedCount;
  } catch (error) {
    logger.error(`[SessionRegistry] Error revoking all sessions: ${error.message}`);
    return 0;
  }
};

/**
 * Get all active sessions for a user
 */
const getUserSessions = async (userId) => {
  try {
    const sessionIds = await redisClient.smembers(`${USER_SESSIONS_PREFIX}${userId}`);
    const sessions = [];

    for (const sessionId of sessionIds) {
      const sessionData = await redisClient.get(`${SESSION_PREFIX}${sessionId}`);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        sessions.push({
          id: session.id,
          fingerprint: session.fingerprint,
          deviceInfo: session.deviceInfo || {
            browser: session.browser || 'Unknown',
            os: session.os || 'Unknown',
            device: session.device || 'Unknown'
          },
          userAgent: session.userAgent,
          ipAddress: session.ipAddress,
          createdAt: session.createdAt,
          lastActive: session.lastActive,
          expiresAt: session.expiresAt,
          isActive: session.isActive
        });
      }
    }

    // Sort by last active (most recent first)
    sessions.sort((a, b) => b.lastActive - a.lastActive);

    return sessions;
  } catch (error) {
    logger.error(`[SessionRegistry] Error getting user sessions: ${error.message}`);
    return [];
  }
};

/**
 * Check if user has reached max sessions
 * If so, revoke oldest sessions
 */
const enforceSessionLimit = async (userId, maxSessions = DEFAULT_MAX_SESSIONS) => {
  try {
    const sessions = await getUserSessions(userId);
    
    if (sessions.length >= maxSessions) {
      // Sort by last active (oldest first)
      const sortedSessions = [...sessions].sort((a, b) => a.lastActive - b.lastActive);
      
      // Revoke oldest sessions to make room
      const toRevoke = sessions.length - maxSessions + 1;
      for (let i = 0; i < toRevoke; i++) {
        await revokeSession(sortedSessions[i].id, userId);
      }
      
      logger.info(`[SessionRegistry] Enforced session limit for user ${userId}, revoked ${toRevoke} old sessions`);
      return true;
    }

    return false;
  } catch (error) {
    logger.error(`[SessionRegistry] Error enforcing session limit: ${error.message}`);
    return false;
  }
};

/**
 * Update session activity
 */
const updateActivity = async (sessionId, userId) => {
  try {
    const sessionData = await redisClient.get(`${SESSION_PREFIX}${sessionId}`);
    
    if (sessionData) {
      const session = JSON.parse(sessionData);
      
      if (session.userId === userId && session.isActive) {
        session.lastActive = Date.now();
        await redisClient.setex(
          `${SESSION_PREFIX}${sessionId}`,
          SESSION_EXPIRY_DAYS * 24 * 60 * 60,
          JSON.stringify(session)
        );
        return true;
      }
    }
    
    return false;
  } catch (error) {
    logger.error(`[SessionRegistry] Error updating activity: ${error.message}`);
    return false;
  }
};

/**
 * Get session count for a user
 */
const getSessionCount = async (userId) => {
  try {
    const sessions = await getUserSessions(userId);
    return sessions.length;
  } catch (error) {
    logger.error(`[SessionRegistry] Error getting session count: ${error.message}`);
    return 0;
  }
};

module.exports = {
  createSession,
  validateSession,
  revokeSession,
  revokeAllSessions,
  getUserSessions,
  enforceSessionLimit,
  updateActivity,
  getSessionCount,
  DEFAULT_MAX_SESSIONS
};
