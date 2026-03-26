const express = require('express');
const router = express.Router();
const SettingsManager = require('../../shared/services/settings/SettingsManager');
const { protect, authorize } = require('../../shared/middleware/protect');
const rateLimit = require('express-rate-limit');
const logger = require('../../utils/logger');

// ─── 🟡 ISSUE 5 FIX — Unified Service Reloaders ─────────────────────────────
const SERVICE_RELOADERS = {
    credentials: async () => {
        logger.info('🔄 Hot-reloading credentials and services (via core route)...');
        const credentialsLoader = require('../../services/credentialsLoader');
        await credentialsLoader.reload();

        // 🔴 BLOCKER 3 FIX — Reset Firebase
        const firebaseAdmin = require('../../shared/config/firebaseAdmin');
        firebaseAdmin.initialized = false;

        // 🔴 BLOCKER 2/3 FIX — Re-initialize Payment Manager
        const paymentManager = require('../../shared/services/payment/PaymentManager');
        paymentManager.drivers = {};
        try {
            await paymentManager.initialize();
            logger.info('✅ PaymentManager re-initialized');
        } catch (err) {
            logger.error('❌ PaymentManager re-initialization failed: ' + err.message);
        }

        // Hot-reload Email Transporter
        try {
            const emailService = require('../../shared/services/emailService');
            if (emailService.resetTransporter) emailService.resetTransporter();
        } catch (err) {
            logger.warn('Email service reloader skipped: ' + err.message);
        }
    }
};

// Create an instance of SettingsManager
const settingsManager = new SettingsManager();

// Rate limiter for public-keys endpoint (prevent mass scraping)
const publicKeyLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20, // 20 requests per minute
    message: { success: false, message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false
});

// @desc    Get App Configuration (Decentralized)
// @route   GET /api/settings/config/app
router.get('/config/app', async (req, res) => {
    try {
        const config = await settingsManager.getAppSettings();
        res.json({ success: true, data: config });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get Public Integration Keys
// @route   GET /api/settings/public-keys
// @access  Public (rate limited)
router.get('/public-keys', publicKeyLimiter, async (req, res) => {
    try {
        const appSettings = await settingsManager.get('app');
        res.json({
            success: true,
            data: {
                firebase: {
                    apiKey: appSettings?.firebaseApiKey || process.env.FIREBASE_API_KEY,
                    authDomain: appSettings?.firebaseAuthDomain || process.env.FIREBASE_AUTH_DOMAIN,
                    projectId: appSettings?.firebaseProjectId || process.env.FIREBASE_PROJECT_ID,
                    storageBucket: appSettings?.firebaseStorageBucket || process.env.FIREBASE_STORAGE_BUCKET,
                    messagingSenderId: appSettings?.firebaseMessagingSenderId || process.env.FIREBASE_MESSAGING_SENDER_ID,
                    appId: appSettings?.firebaseAppId || process.env.FIREBASE_APP_ID,
                    measurementId: appSettings?.firebaseMeasurementId || process.env.FIREBASE_MEASUREMENT_ID
                },
                googleMaps: {
                    apiKey: appSettings?.googleMapsApiKey || process.env.GOOGLE_MAPS_API_KEY
                },
                razorpay: {
                    keyId: appSettings?.razorpayKeyId || process.env.RAZORPAY_KEY_ID
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get Website Configuration (Decentralized)
// @route   GET /api/settings/config/website
router.get('/config/website', async (req, res) => {
    try {
        const config = await settingsManager.getWebsiteSettings();
        res.json({ success: true, data: config });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get settings by category
// @route   GET /api/settings/:category
// NOTE: Test route must come BEFORE :category to avoid matching 'test' as category

// @desc    Send test email
// @route   POST /api/settings/email/test
router.post('/email/test', protect, authorize('admin'), async (req, res) => {
    try {
        const { to } = req.body;

        if (!to) {
            return res.status(400).json({ success: false, message: 'Recipient email is required' });
        }

        // Get email settings
        const emailSettings = await settingsManager.get('email');

        if (!emailSettings || !emailSettings.smtpHost) {
            return res.status(400).json({
                success: false,
                message: 'SMTP settings not configured. Please save email settings first.'
            });
        }

        // Create nodemailer transporter with saved settings
        const nodemailer = require('nodemailer');

        const transporter = nodemailer.createTransport({
            host: emailSettings.smtpHost,
            port: parseInt(emailSettings.smtpPort) || 587,
            secure: emailSettings.smtpPort === '465',
            auth: {
                user: emailSettings.smtpUsername,
                pass: emailSettings.smtpPassword
            }
        });

        // Send test email
        await transporter.sendMail({
            from: `"${emailSettings.emailFromName || 'Gaugyan'}" <${emailSettings.emailFrom}>`,
            to: to,
            subject: 'Test Email - Gaugyan Platform',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #0c2d50;">Test Email Successful!</h2>
                    <p>This is a test email from Gaugyan Platform.</p>
                    <p>If you received this email, your SMTP settings are configured correctly.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">Sent at: ${new Date().toISOString()}</p>
                </div>
            `
        });

        res.json({ success: true, message: `Test email sent to ${to}` });
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get email settings
// @route   GET /api/settings/email
router.get('/email', async (req, res) => {
    try {
        const settings = await settingsManager.getMasked('email');
        res.json({
            category: 'email',
            settings: settings || {}
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @desc    Update email settings
// @route   PUT /api/settings/email
router.put('/email', protect, authorize('admin'), async (req, res) => {
    try {
        const payload = req.body.settings || req.body;
        const userId = req.user?.id;

        // Save to email settings category
        const updatedSettings = await settingsManager.set('email', payload, userId);

        // Bridge to credentials with correct key names for emailService.js
        const encryptionService = require('../../services/encryptionService');
        const Settings = require('../core/Settings');

        const credentialsToSync = {};
        if (payload.smtpHost) credentialsToSync.SMTP_HOST = encryptionService.encrypt(payload.smtpHost);
        if (payload.smtpPort) credentialsToSync.SMTP_PORT = encryptionService.encrypt(String(payload.smtpPort));
        if (payload.smtpUsername) credentialsToSync.SMTP_USER = encryptionService.encrypt(payload.smtpUsername);
        if (payload.smtpPassword) credentialsToSync.SMTP_PASS = encryptionService.encrypt(payload.smtpPassword);
        if (payload.emailFrom) credentialsToSync.SMTP_FROM = encryptionService.encrypt(payload.emailFrom);

        if (Object.keys(credentialsToSync).length > 0) {
            const [credSettings] = await Settings.findOrCreate({
                where: { category: 'credentials' },
                defaults: { settings: credentialsToSync, updatedBy: userId }
            });
            await credSettings.update({
                settings: { ...credSettings.settings, ...credentialsToSync },
                updatedBy: userId
            });

            // Reload credentials so email service picks up new SMTP immediately
            const credentialsLoader = require('../../services/credentialsLoader');
            await credentialsLoader.reload();

            // Reset email transporter so next send uses new credentials
            const emailService = require('../../shared/services/emailService');
            if (emailService.resetTransporter) emailService.resetTransporter();
        }

        res.json({ success: true, message: 'Email settings saved and applied live' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get settings by category (fallback)
// @route   GET /api/settings/:category
router.get('/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const settings = await settingsManager.getMasked(category);
        res.json({
            category,
            settings: settings || {}
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @desc    Update settings by category
// @route   PUT /api/settings/:category
router.put('/:category', protect, authorize('admin'), async (req, res) => {
    try {
        const { category } = req.params;
        const payload = req.body.settings || req.body;
        const userId = req.user.id;

        const updatedSettings = await settingsManager.set(category, payload, userId);

        // ─── 🟡 ISSUE 5 FIX — Consistent hot-reloading ────────────────────────
        if (SERVICE_RELOADERS[category]) {
            await SERVICE_RELOADERS[category]();
        }

        res.json({
            success: true,
            message: 'Settings updated successfully',
            settings: { category, settings: updatedSettings }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @desc    Get all settings (Admin override/debug)
// @route   GET /api/settings
router.get('/', async (req, res) => {
    try {
        const result = await settingsManager.getAll();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
