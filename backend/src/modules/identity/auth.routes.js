const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit'); // Remove generic rateLimit later, although let's just leave it if unused
const User = require('./User');
const { protect } = require('../../shared/middleware/protect');
const { notifyAdmins } = require('../../shared/utils/notificationService');
const userPurgeService = require('../../shared/services/userPurgeService');
const { authLimiter, sensitiveLimiter } = require('../../middleware/security');
const logger = require('../../utils/logger');
const { generateFingerprint } = require('../../utils/deviceFingerprint');

// Generate JWT Token with Session ID
const generateToken = (id, sessionId = null) => {
    const payload = { id };
    if (sessionId) {
        payload.sessionId = sessionId; // ✅ Embed session ID in JWT
    }
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '2h',
    });
};

// Send Token Response via HttpOnly Cookie
const sendTokenResponse = async (user, statusCode, res, req) => {
    const isProduction = process.env.NODE_ENV === 'production';

    // Create session with device fingerprint (SECURITY)
    let sessionId = null;
    try {
        const SessionRegistry = require('../../services/SessionRegistry');
        const deviceInfo = req ? generateFingerprint(req) : {};

        // ✅ FIX 3: Enforce session limit BEFORE creating new session
        await SessionRegistry.enforceSessionLimit(user.id);

        // Create session and get sessionId
        const sessionResult = await SessionRegistry.createSession(user.id, deviceInfo);
        sessionId = sessionResult.sessionId; // ✅ Store sessionId for JWT
    } catch (err) {
        logger.warn(`[Auth] Session creation failed: ${err.message}`);
    }

    // ✅ FIX 1: Embed sessionId in JWT token
    const token = generateToken(user.id, sessionId);

    res.status(statusCode)
        .cookie('token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'None' : 'Lax',
            maxAge: 2 * 60 * 60 * 1000 // 2 hours
        })
        .json({
            success: true,
            token,
            user: {
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePicture: user.profilePicture,
                mobile: user.mobile
            },
        });
};

// @route   POST /api/v1/auth/login
// @desc    Auth user & get token
// @access  Public
// Uses strict authLimiter to prevent brute force
router.post('/login', [authLimiter,
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').exists().withMessage('Password is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();

    try {
        // Check for user email
        console.log('[AUTH] Login attempt for:', email);

        const user = await User.findOne({ where: { email } });

        console.log('[AUTH] User found:', user ? user.email : 'No user');

        if (!user) {
            console.log('[AUTH] Login failed: User not found');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            console.log('[AUTH] Login failed: Invalid password');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log('[AUTH] Login successful for:', user.email);
        sendTokenResponse(user, 200, res, req);
    } catch (error) {
        console.error('[AUTH] Login error:', error.message);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/v1/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6 or more characters'),
    body('firstName').not().isEmpty().withMessage('First name is required'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email: rawEmail, password, firstName, lastName, accountType } = req.body;
    const email = rawEmail.toLowerCase();

    try {
        let user = await User.findOne({ where: { email } });

        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Map accountType to role
        let role = 'user';
        if (accountType === 'Instructor') role = 'instructor';
        else if (accountType === 'Vendor') role = 'vendor';
        else if (accountType === 'GaushalaOwner') role = 'gaushala_owner';
        else if (accountType === 'Artist') role = 'artist';
        // Note: 'Admin' and other privileged roles are intentionally excluded from public registration.
        // Attempts to register as 'Admin' will default to 'user' role.

        user = await User.create({
            name: `${firstName} ${lastName}`.trim(),
            email,
            password,
            role
        });

        // Notify Admins
        await notifyAdmins(
            `New User Registered: ${user.name}`,
            'info',
            { userId: user.id, email: user.email, role: user.role }
        );

        sendTokenResponse(user, 201, res, req);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/v1/auth/firebase-login
// @desc    Login with Firebase (Google/Facebook)
// @access  Public
router.post('/firebase-login', async (req, res) => {
    const { idToken, provider } = req.body;

    try {
        // SECURE VERIFICATION
        const firebaseAdmin = require('../../shared/config/firebaseAdmin');

        // ✅ SAFETY: Check if Firebase was initialized correctly
        if (!firebaseAdmin.initialized && typeof firebaseAdmin.initializeFirebase === 'function') {
            try {
                await firebaseAdmin.initializeFirebase();
            } catch (initErr) {
                console.error('[Auth] Firebase auto-init failed:', initErr.message);
            }
        }

        const admin = firebaseAdmin.admin;
        if (!admin || !admin.app || typeof admin.auth !== 'function') {
            return res.status(503).json({
                success: false,
                message: 'Social login is temporarily unavailable (Firebase not initialized). Please contact support.'
            });
        }

        let decodedToken;

        try {
            decodedToken = await admin.auth().verifyIdToken(idToken);
            console.log('[Auth] Firebase Token Verified for:', decodedToken.email);
        } catch (verifyErr) {
            console.error('[Auth] Token Verification Failed:', verifyErr.message);
            // CRITICAL: Fail if verification fails
            return res.status(401).json({ message: 'Invalid or expired token', error: verifyErr.message });
        }

        const email = decodedToken.email;
        const name = decodedToken.name || email.split('@')[0];
        const picture = decodedToken.picture;
        const uid = decodedToken.uid;

        if (!email) {
            return res.status(400).json({ message: 'Token missing email claim' });
        }

        let user = await User.findOne({ where: { email } });

        if (!user) {
            // Create user
            user = await User.create({
                name,
                email,
                password: Math.random().toString(36).slice(-16) + 'Aa1!', // Longer random password
                profilePicture: picture,
                role: 'user',
                isVerified: decodedToken.email_verified || false,
                googleId: provider === 'google' ? uid : null,
                facebookId: provider === 'facebook' ? uid : null
            });

            // Notify Admins of new user via social
            await notifyAdmins(
                `New Social User: ${user.name}`,
                'info',
                { userId: user.id, email: user.email, provider }
            );
        } else if (picture && user.profilePicture !== picture) {
            // Update existing user with latest info if needed
            user.profilePicture = picture;
            await user.save();
        }

        sendTokenResponse(user, 200, res, req);

    } catch (e) {
        console.error("Firebase Login Error:", e);
        res.status(500).json({ message: 'Server error: ' + e.message });
    }
});

// @route   POST /api/v1/auth/mobile-login
// @desc    Login with Mobile Number (Firebase)
// @access  Public
router.post('/mobile-login', async (req, res) => {
    const { idToken, phoneNumber } = req.body;

    try {
        // SECURE VERIFICATION
        const firebaseAdmin = require('../../shared/config/firebaseAdmin');

        // ✅ SAFETY: Check if Firebase was initialized correctly
        if (!firebaseAdmin.initialized && typeof firebaseAdmin.initializeFirebase === 'function') {
            try {
                await firebaseAdmin.initializeFirebase();
            } catch (initErr) {
                console.error('[Auth] Firebase mobile auto-init failed:', initErr.message);
            }
        }

        const admin = firebaseAdmin.admin;
        if (!admin || !admin.app || typeof admin.auth !== 'function') {
            return res.status(503).json({
                success: false,
                message: 'Mobile login is temporarily unavailable (Firebase not initialized).'
            });
        }

        let decodedToken;

        try {
            decodedToken = await admin.auth().verifyIdToken(idToken);
        } catch (verifyErr) {
            console.error('[Auth] Mobile Token Verification Failed:', verifyErr.message);
            return res.status(401).json({ message: 'Invalid token' });
        }

        const phone = decodedToken.phone_number || phoneNumber;

        if (!phone) {
            console.log('[Mobile Auth] Token missing phone_number claim');
            return res.status(400).json({ message: 'Phone number required' });
        }

        // Ensure the token actually belongs to the phone number claimed (if passed in body)
        if (phoneNumber && decodedToken.phone_number && phoneNumber !== decodedToken.phone_number) {
            console.warn('[Security] Phone mismatch:', phoneNumber, 'vs', decodedToken.phone_number);
            return res.status(403).json({ message: 'Phone number verification mismatch' });
        }

        // Check user by mobile field logic
        let user = await User.findOne({ where: { mobile: phone } });

        // Fallback: Check if stored in email (legacy/placeholder)
        if (!user) {
            const emailPlaceholder = `${phone.replace('+', '')}@mobile.bharat`;
            user = await User.findOne({ where: { email: emailPlaceholder } });
        }

        if (!user) {
            // Create user
            const emailPlaceholder = `${phone.replace('+', '')}@mobile.bharat`;
            user = await User.create({
                name: 'Mobile User',
                email: emailPlaceholder,
                mobile: phone,
                password: Math.random().toString(36).slice(-16) + 'Aa1!',
                role: 'user',
                isVerified: true // Phone verified by Firebase
            });
        }

        sendTokenResponse(user, 200, res, req);

    } catch (e) {
        console.error("Mobile Login Error:", e);
        res.status(500).json({ message: 'Server error: ' + e.message });
    }
});


// @route   POST /api/v1/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(401).json({ message: 'No refresh token' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        // Check if user still exists
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // Generate new access token
        const token = generateToken(user.id);
        const isProduction = process.env.NODE_ENV === 'production';

        res.cookie('token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'None' : 'Lax',
            maxAge: 2 * 60 * 60 * 1000
        }).json({
            token,
        });
    } catch (error) {
        console.error('Refresh token error:', error);
        return res.status(401).json({ message: 'Invalid refresh token' });
    }
});

// @route   POST /api/v1/auth/logout
// @desc    Logout user / Clear cookie / Blacklist token
// @access  Private-
router.post('/logout', protect, async (req, res) => {
    try {
        const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

        if (token) {
            const { blacklistToken } = require('../../middleware/auth');
            // Blacklist for 2 hours (matching token expiry)
            await blacklistToken(token, 2 * 60 * 60);
        }

        res.cookie('token', 'none', {
            expires: new Date(Date.now() + 1 * 1000),
            httpOnly: true,
        });
        res.json({ success: true, message: 'Logged out successfully and token revoked' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Logout failed' });
    }
});

// @route   GET /api/v1/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        // Get user from database (protect middleware sets req.user.id)
        // Exclude password
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        // Convert to plain object and add _id for compatibility
        const userData = user.toJSON();
        userData._id = user.id;

        res.status(200).json({
            success: true,
            data: userData
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/v1/auth/facebook
// @desc    Redirect to Facebook OAuth
// @access  Public
router.get('/facebook', (req, res) => {
    // SECURITY: Facebook App ID must be set in environment variables
    const appId = process.env.FACEBOOK_APP_ID;
    if (!appId) {
        logger.error('Facebook App ID not configured');
        return res.status(503).json({ success: false, message: 'Facebook login not configured' });
    }
    const redirectUri = `${process.env.API_URL || 'https://api.bharatworld.org/api'}/v1/auth/facebook/callback`;
    const scope = 'email,public_profile';

    // State param is good practice for security but skipped for simplicity in manual flow unless needed
    const url = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code`;

    res.redirect(url);
});

// @route   GET /api/v1/auth/facebook/callback
// @desc    Facebook OAuth Callback
// @access  Public
router.get('/facebook/callback', async (req, res) => {
    const { code, error } = req.query;
    const axios = require('axios');

    const clientUrl = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',')[0] : 'https://bharatworld.org';
    if (error) {
        return res.redirect(`${clientUrl}/login?error=FacebookLoginFailed`);
    }

    if (!code) {
        return res.redirect(`${clientUrl}/login?error=NoCode`);
    }

    try {
        const appId = process.env.FACEBOOK_APP_ID;
        const appSecret = process.env.FACEBOOK_APP_SECRET;
        if (!appId || !appSecret) {
            logger.error('Facebook credentials not configured');
            return res.redirect(`${clientUrl}/login?error=FacebookNotConfigured`);
        }
        const redirectUri = `${process.env.API_URL || 'https://api.bharatworld.org/api'}/v1/auth/facebook/callback`;

        // 1. Exchange Code for Token
        const tokenRes = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
            params: {
                client_id: appId,
                client_secret: appSecret,
                redirect_uri: redirectUri,
                code: code
            }
        });

        const { access_token } = tokenRes.data;

        // 2. Get User Info
        const userRes = await axios.get('https://graph.facebook.com/me', {
            params: {
                fields: 'id,name,email,picture',
                access_token: access_token
            }
        });

        const fbUser = userRes.data;
        const email = fbUser.email || `${fbUser.id}@facebook.bharat.com`; // Fallback if no email
        const name = fbUser.name;
        const picture = fbUser.picture?.data?.url;

        // 3. Find or Create User
        let user = await User.findOne({ where: { email } });

        if (!user) {
            user = await User.create({
                name,
                email,
                password: Math.random().toString(36).slice(-8) + 'Fb!', // Random secure-ish password
                role: 'user',
                profilePicture: picture,
                isVerified: true
            });
            console.log(`[Facebook Auth] Created new user: ${email}`);
        } else {
            console.log(`[Facebook Auth] Logged in existing user: ${email}`);
        }

        // 4. Generate Token & Redirect
        const token = generateToken(user.id);

        // Redirect to Frontend with Token
        res.redirect(`${clientUrl}/login?token=${token}`);

    } catch (err) {
        console.error('Facebook Auth Error:', err.response?.data || err.message);
        res.redirect(`${clientUrl}/login?error=AuthFailed`);
    }
});


// @route   POST /api/v1/auth/forgot-password
// @desc    Forgot Password - Send Reset Email
// @access  Public
router.post('/forgot-password', [sensitiveLimiter,
    body('email').isEmail().withMessage('Please include a valid email')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;
    const crypto = require('crypto');
    const { sendEmail } = require('../../shared/services/email.service');

    try {
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate Token
        const resetToken = crypto.randomBytes(20).toString('hex');

        // Hash token and set to resetPasswordToken field
        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Set expire (10 minutes)
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

        await user.save();

        // Create reset URL
        // Allow client url override via body for flexibility or use env
        const clientUrl = req.body.clientUrl || process.env.CLIENT_URL || 'https://bharatworld.org';
        // Clean trailing slash
        const baseUrl = clientUrl.replace(/\/$/, '');
        const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

        const message = `
        <h1>You have requested a password reset</h1>
        <p>Please click on the link below to reset your password:</p>
        <a href="${resetUrl}" clicktracking=off>${resetUrl}</a>
        <p>This link is valid for 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
        `;

        try {
            const sent = await sendEmail({
                to: user.email,
                subject: 'Password Reset Request',
                html: message,
                text: `Reset Password: ${resetUrl}`
            });

            if (sent) {
                res.status(200).json({ success: true, data: 'Email sent' });
            } else {
                // Rollback
                user.resetPasswordToken = null;
                user.resetPasswordExpire = null;
                await user.save();
                return res.status(500).json({ message: 'Email could not be sent' });
            }
        } catch (err) {
            user.resetPasswordToken = null;
            user.resetPasswordExpire = null;
            await user.save();
            return res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/v1/auth/reset-password
// @desc    Reset Password using token
// @access  Public
router.post('/reset-password', [
    body('password').isLength({ min: 6 }).withMessage('Password must be 6 or more characters'),
    body('token').not().isEmpty().withMessage('Token is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { token, password } = req.body;
    const crypto = require('crypto');

    try {
        // Hash token to match DB
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const { Op } = require('sequelize');

        const user = await User.findOne({
            where: {
                resetPasswordToken,
                resetPasswordExpire: { [Op.gt]: Date.now() } // Check if not expired
            }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        // Set new password
        // The User model hook will automatically hash this password
        user.password = password;
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;

        await user.save();

        // Optional: Send success email?

        // Generate new JWT to log them in immediately
        const authToken = generateToken(user.id);

        res.status(200).json({
            success: true,
            data: 'Password updated successfully',
            token: authToken,
            user: {
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/v1/auth/purge-account
// @desc    Permanently delete account and all associated data
// @access  Private-
router.post('/purge-account', [protect, sensitiveLimiter], async (req, res) => {
    try {
        const userId = req.user.id;

        logger.info(`[Auth] User ${userId} requested self-account purge.`);

        // Trigger deep recursive purge
        const result = await userPurgeService.purgeUser(userId);

        // Optionally notifies admins if needed
        await notifyAdmins(
            `User Self-Purge: Account ID ${userId} deleted.`,
            'warning',
            { userId, reason: 'User requested self-deletion' }
        );

        res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        console.error('Account purge error:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
});

module.exports = router;
