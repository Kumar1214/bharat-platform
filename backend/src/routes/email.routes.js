/**
 * Email Unsubscribe Route
 * Public endpoint — no authentication required.
 * Handles one-click unsubscribe (RFC 8058) and browser unsubscribe.
 */
const express = require('express');
const router = express.Router();
const User = require('../modules/identity/User');
const { verifyUnsubToken } = require('../shared/services/shortcodeEngine');

const SITE_URL = process.env.SITE_URL || 'https://bharatworld.org';

/**
 * GET /api/email/unsubscribe?uid=123&token=abc123
 * Browser unsubscribe — shows confirmation page
 */
router.get('/unsubscribe', async (req, res) => {
    try {
        const { uid, token } = req.query;

        if (!uid || !token) {
            return res.status(400).send(unsubPage('Invalid Link', 'The unsubscribe link is invalid or expired.', false));
        }

        // Verify token
        if (!verifyUnsubToken(uid, token)) {
            return res.status(403).send(unsubPage('Invalid Token', 'This unsubscribe link is invalid. Please contact support.', false));
        }

        // Unsubscribe user
        const user = await User.findByPk(uid);
        if (!user) {
            return res.status(404).send(unsubPage('User Not Found', 'No account found for this link.', false));
        }

        user.isEmailSubscribed = false;
        await user.save();

        console.log(`📧 User ${user.email} unsubscribed from emails`);

        return res.send(unsubPage(
            'Unsubscribed Successfully',
            `<strong>${user.email}</strong> has been removed from our mailing list.<br>You will no longer receive marketing emails from Bharat World.<br><br>Note: You may still receive essential account and transaction emails.`,
            true
        ));
    } catch (error) {
        console.error('Unsubscribe error:', error);
        return res.status(500).send(unsubPage('Error', 'Something went wrong. Please try again later.', false));
    }
});

/**
 * POST /api/email/unsubscribe (One-Click Unsubscribe — RFC 8058)
 * Called automatically by email clients (Gmail, Yahoo) via List-Unsubscribe-Post header
 */
router.post('/unsubscribe', async (req, res) => {
    try {
        const { uid, token } = req.query;

        if (!uid || !token || !verifyUnsubToken(uid, token)) {
            return res.status(400).json({ success: false, message: 'Invalid request' });
        }

        const user = await User.findByPk(uid);
        if (user) {
            user.isEmailSubscribed = false;
            await user.save();
            console.log(`📧 One-click unsubscribe: ${user.email}`);
        }

        return res.json({ success: true });
    } catch (error) {
        console.error('One-click unsubscribe error:', error);
        return res.status(500).json({ success: false });
    }
});

/**
 * GET /api/email/resubscribe?uid=123&token=abc123
 * Re-subscribe (for admin-triggered re-subscription links)
 */
router.get('/resubscribe', async (req, res) => {
    try {
        const { uid, token } = req.query;

        if (!uid || !token || !verifyUnsubToken(uid, token)) {
            return res.status(400).send(unsubPage('Invalid Link', 'The re-subscribe link is invalid.', false));
        }

        const user = await User.findByPk(uid);
        if (user) {
            user.isEmailSubscribed = true;
            await user.save();
        }

        return res.send(unsubPage(
            'Re-subscribed!',
            'You have been re-subscribed to Bharat World emails.',
            true
        ));
    } catch (error) {
        console.error('Resubscribe error:', error);
        return res.status(500).send(unsubPage('Error', 'Something went wrong.', false));
    }
});

/**
 * Generate a self-contained unsubscribe page (no external deps)
 */
function unsubPage(title, message, success) {
    const color = success ? '#10B981' : '#EF4444';
    const icon = success ? '✅' : '⚠️';
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - Bharat World</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f0f2f5; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
        .card { background: #fff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); max-width: 480px; width: 100%; padding: 48px 36px; text-align: center; }
        .icon { font-size: 48px; margin-bottom: 16px; }
        h1 { font-size: 22px; color: #1f2937; margin-bottom: 12px; }
        .msg { font-size: 15px; color: #6b7280; line-height: 1.6; margin-bottom: 24px; }
        .bar { width: 60px; height: 4px; background: ${color}; border-radius: 2px; margin: 0 auto 24px auto; }
        .btn { display: inline-block; padding: 10px 24px; background: #0c2d50; color: #fff; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 600; }
        .logo { width: 48px; height: 48px; margin-bottom: 16px; border-radius: 10px; }
    </style>
</head>
<body>
    <div class="card">
        <img src="${SITE_URL}/bharat-logo.png" alt="Bharat" class="logo">
        <div class="icon">${icon}</div>
        <div class="bar"></div>
        <h1>${title}</h1>
        <p class="msg">${message}</p>
        <a href="${SITE_URL}" class="btn">Go to Bharat World</a>
    </div>
</body>
</html>`;
}

module.exports = router;
