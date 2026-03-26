const nodemailer = require('nodemailer');
const crypto = require('crypto');
const Settings = require('../../modules/core/Settings');
const { replaceShortcodes, generateUnsubToken } = require('./shortcodeEngine');
const { wrapEmail, htmlToPlainText } = require('./emailWrapper');
const credentialsLoader = require('../services/credentialsLoader');

const SITE_URL = process.env.SITE_URL || 'https://bharatworld.org';
const API_URL = process.env.API_URL || 'https://api.bharatworld.org';

/**
 * Get SMTP credentials from database ONLY
 * NO fallback to environment variables
 */
const getSMTPConfig = async () => {
  // Load from database ONLY (no env fallback)
  const host = await credentialsLoader.get('SMTP_HOST');
  const port = await credentialsLoader.get('SMTP_PORT');
  const user = await credentialsLoader.get('SMTP_USER');
  const pass = await credentialsLoader.get('SMTP_PASS');

  // CRITICAL: Fail if credentials not configured
  if (!host || !user || !pass) {
    throw new Error('SMTP credentials not configured in database. Please set them in Admin Dashboard → Settings → Credentials');
  }

  return { host, port: port || 587, user, pass };
};

/**
 * Send a production-grade email with:
 * - Shortcode replacement from context data
 * - Professional email wrapper (logo, footer, unsubscribe)
 * - Deliverability headers (List-Unsubscribe, Message-ID, etc.)
 * - Plain text fallback (multipart)
 * 
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML content (may contain {{SHORTCODES}})
 * @param {string} options.text - Optional plain text override
 * @param {Object} options.context - Shortcode context { user, order, course, ... }
 * @param {boolean} options.skipWrapper - Skip the email wrapper (for raw HTML emails)
 * @param {boolean} options.skipShortcodes - Skip shortcode replacement
 */
const sendEmail = async ({ to, subject, html, text, context, skipWrapper, skipShortcodes }) => {
    try {
        // 1. Fetch Settings
        const [emailSettingsDoc, generalSettingsDoc] = await Promise.all([
            Settings.findOne({ where: { category: 'email' } }),
            Settings.findOne({ where: { category: 'general' } })
        ]);

        if (!emailSettingsDoc || !emailSettingsDoc.settings) {
            console.warn('Email settings not configured. Email not sent.');
            return false;
        }

        const config = emailSettingsDoc.settings;
        const generalConfig = generalSettingsDoc?.settings || {};

        if (!config.smtpHost || !config.smtpUsername || !config.smtpPassword) {
            console.warn('Incomplete SMTP configuration. Email not sent.');
            return false;
        }

        // 2. Shortcode replacement
        let processedHtml = html;
        let processedSubject = subject;
        if (!skipShortcodes && context) {
            const fullContext = { ...context, settings: { ...generalConfig, ...context.settings } };
            processedHtml = replaceShortcodes(html, fullContext);
            processedSubject = replaceShortcodes(subject, fullContext);
        }

        // 3. Wrap in professional template
        if (!skipWrapper) {
            const user = context?.user || {};
            const unsubscribeUrl = user.id
                ? `${API_URL}/api/email/unsubscribe?uid=${user.id}&token=${generateUnsubToken(user.id)}`
                : `${SITE_URL}/unsubscribe`;

            processedHtml = wrapEmail(processedHtml, {
                logoUrl: generalConfig.logo ? `${SITE_URL}${generalConfig.logo}` : `${SITE_URL}/bharat-logo.png`,
                platformName: generalConfig.siteName || 'Bharat World',
                supportEmail: config.emailFrom || 'info@bharatworld.org',
                unsubscribeUrl,
            });
        }

        // 4. Plain text fallback
        const plainText = text || htmlToPlainText(processedHtml);

        // 5. Create transporter (use database credentials)
        const smtpConfig = await getSMTPConfig();

        if (!smtpConfig.host || !smtpConfig.user || !smtpConfig.pass) {
            console.warn('SMTP credentials not configured. Email not sent.');
            return false;
        }

        const transporter = nodemailer.createTransport({
            host: smtpConfig.host,
            port: smtpConfig.port || 587,
            secure: smtpConfig.port == 465,
            auth: {
                user: smtpConfig.user,
                pass: smtpConfig.pass,
            },
            // Connection pooling for bulk sends
            pool: true,
            maxConnections: 5,
            maxMessages: 100,
        });

        const fromAddress = config.emailFrom || config.smtpUsername;
        const fromName = config.emailFromName || generalConfig.siteName || 'Bharat';

        // 6. Build unsubscribe header (Google/Yahoo Feb 2024 requirement for bulk senders)
        const user = context?.user || {};
        const listUnsubscribeUrl = user.id
            ? `${API_URL}/api/email/unsubscribe?uid=${user.id}&token=${generateUnsubToken(user.id)}`
            : null;

        // 7. Deliverability headers
        const messageId = `<${crypto.randomUUID()}@${config.smtpHost.replace(/^smtp\./, '')}>`;

        const mailOptions = {
            from: `"${fromName}" <${fromAddress}>`,
            to,
            subject: processedSubject,
            text: plainText,
            html: processedHtml,
            // Deliverability headers
            messageId,
            headers: {
                'X-Mailer': 'Bharat Platform v1.0',
                'X-Entity-Ref-ID': crypto.randomUUID(),
                'Precedence': 'bulk',
                // Feedback-ID for Gmail postmaster tools (format: campaign:sender:type:id)
                'Feedback-ID': `bharat:${fromAddress.split('@')[1]}:transactional:${Date.now()}`,
            },
        };

        // Add List-Unsubscribe header (required by Gmail/Yahoo for bulk senders)
        if (listUnsubscribeUrl) {
            mailOptions.headers['List-Unsubscribe'] = `<${listUnsubscribeUrl}>`;
            mailOptions.headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
        }

        // 8. Send
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent to ${to} | MessageID: ${info.messageId}`);
        return true;

    } catch (error) {
        console.error(`❌ Email to ${to} failed:`, error.message);
        return false;
    }
};

module.exports = { sendEmail };
