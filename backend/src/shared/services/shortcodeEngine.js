/**
 * Bharat Email Shortcode Engine
 * Replaces {{SHORTCODE}} tags in email content with real database values.
 * 
 * Usage:
 *   const { replaceShortcodes } = require('./shortcodeEngine');
 *   const html = replaceShortcodes(templateContent, { user, order, course, platform });
 */

const { formatCurrency } = require('../../utils/helpers');
const SITE_URL = process.env.SITE_URL || 'https://bharatworld.org';
const API_URL = process.env.API_URL || 'https://api.bharatworld.org';

/**
 * Build the shortcode map from available context data
 * @param {Object} context - { user, order, course, exam, quiz, donation, booking, platform, settings, currency, locale }
 * @returns {Object} key-value map of shortcode -> replacement value
 */
function buildShortcodeMap(context = {}) {
    const { user, order, course, exam, quiz, donation, booking, platform, settings } = context;
    const currency = context.currency || settings?.currency || 'INR';
    const locale = context.locale || settings?.locale || 'en-IN';
    const u = user || {};
    const nameParts = (u.name || '').split(' ');

    const map = {
        // ── User ───────────────────────────────────
        USER_NAME: u.name || 'User',
        FIRST_NAME: nameParts[0] || 'User',
        LAST_NAME: nameParts.slice(1).join(' ') || '',
        USER_EMAIL: u.email || '',
        USER_PHONE: u.mobile || u.phone || '',
        USERNAME: u.username || u.email || '',
        USER_ROLE: u.role || 'user',
        USER_PASSWORD: context.plainPassword || '********',
        USER_PROFILE_URL: u.id ? `${SITE_URL}/profile/${u.id}` : SITE_URL,

        // ── Platform ───────────────────────────────
        PLATFORM_NAME: settings?.siteName || platform?.name || 'Bharat World',
        SITE_URL: settings?.canonicalUrl || SITE_URL,
        SUPPORT_EMAIL: settings?.supportEmail || 'support@bharatworld.org',
        LOGO_URL: settings?.logo ? `${SITE_URL}${settings.logo}` : `${SITE_URL}/bharat-logo.png`,
        LOGIN_URL: `${SITE_URL}/login`,
        DASHBOARD_URL: `${SITE_URL}/dashboard`,

        // ── Authentication ─────────────────────────
        OTP_CODE: context.otpCode || '',
        VERIFICATION_LINK: context.verificationLink || '',
        RESET_LINK: context.resetLink || '',
        AUTH_TOKEN: context.authToken || '',

        // ── E-Commerce ─────────────────────────────
        ORDER_ID: order?.id || order?.orderNumber || '',
        ORDER_TOTAL: order?.total != null ? formatCurrency(order.total, order.currency || currency, locale) : '',
        ORDER_STATUS: order?.status || '',
        PRODUCT_NAME: order?.productName || context.productName || '',
        PRODUCT_PRICE: order?.productPrice != null ? formatCurrency(order.productPrice, order.currency || currency, locale) : '',
        TRACKING_NUMBER: order?.trackingNumber || '',
        DELIVERY_DATE: order?.deliveryDate || '',
        PAYMENT_METHOD: order?.paymentMethod || '',
        INVOICE_URL: order?.id ? `${SITE_URL}/orders/${order.id}/invoice` : '',
        COUPON_CODE: context.couponCode || '',
        DISCOUNT_AMOUNT: context.discountAmount != null ? formatCurrency(context.discountAmount, order?.currency || currency, locale) : '',

        // ── Courses & Education ────────────────────
        COURSE_NAME: course?.title || course?.name || '',
        COURSE_URL: course?.id ? `${SITE_URL}/courses/${course.id}` : '',
        INSTRUCTOR_NAME: context.instructorName || course?.instructorName || '',
        EXAM_NAME: exam?.title || exam?.name || '',
        EXAM_SCORE: context.examScore != null ? String(context.examScore) : '',
        CERTIFICATE_URL: context.certificateUrl || '',
        QUIZ_NAME: quiz?.title || quiz?.name || '',
        ENROLLMENT_DATE: context.enrollmentDate || '',

        // ── Gaushala & Donations ───────────────────
        DONATION_AMOUNT: donation?.amount != null ? formatCurrency(donation.amount, donation.currency || currency, locale) : '',
        DONOR_NAME: donation?.donorName || u.name || '',
        GAUSHALA_NAME: donation?.gaushalaName || context.gaushalaName || '',
        RECEIPT_NUMBER: donation?.receiptNumber || '',

        // ── Astrology ──────────────────────────────
        ASTROLOGER_NAME: booking?.astrologerName || context.astrologerName || '',
        BOOKING_DATE: booking?.date || context.bookingDate || '',
        CONSULTATION_TYPE: booking?.type || context.consultationType || '',
        BOOKING_ID: booking?.id || '',

        // ── System & Utility ───────────────────────
        CURRENT_DATE: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
        CURRENT_YEAR: String(new Date().getFullYear()),
        UNSUBSCRIBE_LINK: u.id ? `${API_URL}/api/email/unsubscribe?uid=${u.id}&token=${generateUnsubToken(u.id)}` : '#',
        PRIVACY_URL: `${SITE_URL}/privacy-policy`,
        TERMS_URL: `${SITE_URL}/terms-of-service`,
        CUSTOM_MESSAGE: context.customMessage || '',
    };

    return map;
}

/**
 * Replace all {{SHORTCODE}} tags in content with actual values
 * @param {string} content - HTML or text content with {{SHORTCODE}} tags
 * @param {Object} context - Data context for replacement
 * @returns {string} Content with shortcodes replaced
 */
function replaceShortcodes(content, context = {}) {
    if (!content) return '';

    const map = buildShortcodeMap(context);

    // Replace all {{KEY}} patterns
    return content.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
        if (map.hasOwnProperty(key)) {
            return map[key] != null ? String(map[key]) : '';
        }
        // Leave unknown shortcodes as-is for debugging
        return match;
    });
}

/**
 * Generate a simple HMAC-like unsubscribe token for a user ID
 * (Prevents unauthorized unsubscription)
 */
function generateUnsubToken(userId) {
    const crypto = require('crypto');
    // SECURITY: Use a dedicated secret - require it to be set
    const secret = process.env.JWT_SECRET || process.env.UNSUB_SECRET;
    if (!secret) {
        throw new Error('FATAL: UNSUB_SECRET or JWT_SECRET environment variable is not set.');
    }
    return crypto.createHmac('sha256', secret).update(String(userId)).digest('hex').substring(0, 16);
}

/**
 * Verify an unsubscribe token
 */
function verifyUnsubToken(userId, token) {
    return generateUnsubToken(userId) === token;
}

module.exports = {
    replaceShortcodes,
    buildShortcodeMap,
    generateUnsubToken,
    verifyUnsubToken
};
