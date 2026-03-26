/**
 * Session Management Routes
 * Allows users to view and manage their active sessions
 */

const express = require('express');
const router = express.Router();
// ✅ FIX 4 & 5: Use auth middleware with session validation (not shared/middleware/protect)
const { protect } = require('../../middleware/auth');
const SessionRegistry = require('../../services/SessionRegistry');
const { formatDeviceInfo } = require('../../utils/deviceFingerprint');
const logger = require('../../utils/logger');

/**
 * GET /api/v1/auth/sessions
 * @desc Get all active sessions for current user
 * @access Private
 */
router.get('/sessions', protect, async (req, res) => {
    try {
        const userId = req.user.id;
        const sessions = await SessionRegistry.getUserSessions(userId);

        // Format sessions for display
        const formattedSessions = sessions.map(session => ({
            id: session.id,
            device: formatDeviceInfo(session.deviceInfo || {
                browser: session.browser,
                os: session.os,
                device: session.device
            }),
            fingerprint: session.fingerprint?.substring(0, 16) + '...' || 'Unknown',
            ipAddress: session.ipAddress || 'Unknown',
            createdAt: new Date(session.createdAt).toISOString(),
            lastActive: new Date(session.lastActive).toISOString(),
            expiresAt: new Date(session.expiresAt).toISOString()
        }));

        res.json({
            success: true,
            sessions: formattedSessions,
            count: formattedSessions.length
        });
    } catch (error) {
        logger.error(`[SessionRoutes] Error getting sessions: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving sessions'
        });
    }
});

/**
 * DELETE /api/v1/auth/sessions/:sessionId
 * @desc Revoke a specific session
 * @access Private
 */
router.delete('/sessions/:sessionId', protect, async (req, res) => {
    try {
        const userId = req.user.id;
        const { sessionId } = req.params;

        const success = await SessionRegistry.revokeSession(sessionId, userId);

        if (success) {
            logger.info(`[SessionRoutes] User ${userId} revoked session ${sessionId}`);
            res.json({
                success: true,
                message: 'Session revoked successfully'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Session not found or already revoked'
            });
        }
    } catch (error) {
        logger.error(`[SessionRoutes] Error revoking session: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Error revoking session'
        });
    }
});

/**
 * DELETE /api/v1/auth/sessions
 * @desc Revoke all sessions except current
 * @access Private
 */
router.delete('/sessions', protect, async (req, res) => {
    try {
        const userId = req.user.id;
        const currentSessionId = req.session?.id;

        const revokedCount = await SessionRegistry.revokeAllSessions(userId, currentSessionId);

        logger.info(`[SessionRoutes] User ${userId} revoked ${revokedCount} sessions`);

        res.json({
            success: true,
            message: `Revoked ${revokedCount} sessions`,
            revokedCount
        });
    } catch (error) {
        logger.error(`[SessionRoutes] Error revoking all sessions: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Error revoking sessions'
        });
    }
});

/**
 * POST /api/v1/auth/sessions/limit
 * @desc Set maximum concurrent sessions limit
 * @access Private (Admin only)
 */
router.post('/sessions/limit', protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        const { maxSessions } = req.body;

        if (!maxSessions || typeof maxSessions !== 'number' || maxSessions < 1 || maxSessions > 10) {
            return res.status(400).json({
                success: false,
                message: 'maxSessions must be a number between 1 and 10'
            });
        }

        // Store in config (would typically be in database or environment)
        process.env.MAX_CONCURRENT_SESSIONS = maxSessions.toString();

        logger.info(`[SessionRoutes] Admin ${req.user.email} set max sessions to ${maxSessions}`);

        res.json({
            success: true,
            message: `Maximum concurrent sessions set to ${maxSessions}`,
            maxSessions
        });
    } catch (error) {
        logger.error(`[SessionRoutes] Error setting session limit: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Error setting session limit'
        });
    }
});

module.exports = router;
