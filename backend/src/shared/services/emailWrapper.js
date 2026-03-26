/**
 * Bharat Email Wrapper
 * Wraps email content in a professional, deliverable HTML template
 * with logo, branding, unsubscribe footer, and proper structure.
 * 
 * Follows CAN-SPAM / GDPR / Google & Yahoo Feb 2024 sender requirements.
 */

const SITE_URL = process.env.SITE_URL || 'https://bharatworld.org';
const API_URL = process.env.API_URL || 'https://api.bharatworld.org';

/**
 * Wrap email HTML content in full professional template
 * @param {string} bodyHtml - The inner email content (already shortcode-replaced)
 * @param {Object} options
 * @param {string} options.logoUrl - Full URL to logo image
 * @param {string} options.platformName - e.g. "Bharat World"
 * @param {string} options.supportEmail - e.g. "support@bharatworld.org"
 * @param {string} options.unsubscribeUrl - Full unsubscribe link for this user
 * @param {string} options.preheader - Preview text (hidden, shown in inbox previews)
 * @returns {string} Full HTML email
 */
function wrapEmail(bodyHtml, options = {}) {
    const {
        logoUrl = `${SITE_URL}/bharat-logo.png`,
        platformName = 'Bharat World',
        supportEmail = 'info@bharatworld.org',
        unsubscribeUrl = '#',
        preheader = ''
    } = options;

    const year = new Date().getFullYear();

    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="x-apple-disable-message-reformatting">
    <title>${platformName}</title>
    <!--[if mso]>
    <noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
    <![endif]-->
    <style>
        /* Reset */
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
        body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
        a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
        /* Dark mode */
        @media (prefers-color-scheme: dark) {
            .email-bg { background-color: #1a1a2e !important; }
            .email-card { background-color: #16213e !important; }
            .email-text { color: #e0e0e0 !important; }
            .email-muted { color: #a0a0a0 !important; }
        }
        /* Mobile */
        @media only screen and (max-width: 600px) {
            .email-container { width: 100% !important; max-width: 100% !important; }
            .email-padding { padding: 16px !important; }
        }
    </style>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family: 'Segoe UI', Arial, Helvetica, sans-serif;" class="email-bg">
    ${preheader ? `<div style="display:none;font-size:1px;color:#f4f6f9;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${preheader}</div>` : ''}

    <!-- Outer Table -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:#f4f6f9;">
        <tr>
            <td align="center" style="padding: 24px 8px;">

                <!-- Email Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" class="email-container" style="max-width:600px; width:100%;">

                    <!-- LOGO HEADER -->
                    <tr>
                        <td align="center" style="padding: 24px 0 16px 0;">
                            <a href="${SITE_URL}" target="_blank" style="text-decoration:none;">
                                <img src="${logoUrl}" alt="${platformName}" width="56" height="56" style="display:block; border-radius:12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);" />
                            </a>
                            <p style="margin: 8px 0 0 0; font-size:18px; font-weight:700; color:#0c2d50; letter-spacing:-0.3px;">${platformName}</p>
                        </td>
                    </tr>

                    <!-- CONTENT CARD -->
                    <tr>
                        <td class="email-card" style="background-color:#ffffff; border-radius:12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); overflow:hidden;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td class="email-padding" style="padding: 32px 36px;">
                                        <!-- ======= EMAIL BODY START ======= -->
                                        <div class="email-text" style="color:#1f2937; font-size:15px; line-height:1.7;">
                                            ${bodyHtml}
                                        </div>
                                        <!-- ======= EMAIL BODY END ======= -->
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                        <td style="padding: 24px 12px; text-align:center;">
                            <!-- Social Links -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 0 auto 16px auto;">
                                <tr>
                                    <td style="padding: 0 6px;">
                                        <a href="https://facebook.com/bharatworld" style="display:inline-block; width:30px; height:30px; border-radius:50%; background:#e5e7eb; text-align:center; line-height:30px; color:#6b7280; text-decoration:none; font-size:14px;">f</a>
                                    </td>
                                    <td style="padding: 0 6px;">
                                        <a href="https://instagram.com/bharatworld" style="display:inline-block; width:30px; height:30px; border-radius:50%; background:#e5e7eb; text-align:center; line-height:30px; color:#6b7280; text-decoration:none; font-size:14px;">ig</a>
                                    </td>
                                    <td style="padding: 0 6px;">
                                        <a href="https://youtube.com/@bharatworld" style="display:inline-block; width:30px; height:30px; border-radius:50%; background:#e5e7eb; text-align:center; line-height:30px; color:#6b7280; text-decoration:none; font-size:14px;">yt</a>
                                    </td>
                                </tr>
                            </table>

                            <p class="email-muted" style="margin:0 0 6px 0; font-size:12px; color:#9ca3af; line-height:1.5;">
                                You are receiving this email because you are a registered member of ${platformName}.
                            </p>
                            <p style="margin:0 0 6px 0; font-size:12px; color:#9ca3af;">
                                ${platformName} &bull; <a href="mailto:${supportEmail}" style="color:#6b7280; text-decoration:underline;">${supportEmail}</a>
                            </p>
                            <p style="margin:0; font-size:12px;">
                                <a href="${unsubscribeUrl}" style="color:#ef4444; text-decoration:underline; font-weight:500;">Unsubscribe</a>
                                &nbsp;&bull;&nbsp;
                                <a href="${SITE_URL}/privacy-policy" style="color:#6b7280; text-decoration:underline;">Privacy Policy</a>
                                &nbsp;&bull;&nbsp;
                                <a href="${SITE_URL}/terms-of-service" style="color:#6b7280; text-decoration:underline;">Terms</a>
                            </p>
                            <p style="margin:8px 0 0 0; font-size:11px; color:#d1d5db;">&copy; ${year} ${platformName}. All rights reserved.</p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

/**
 * Strip HTML to create plain text fallback (for deliverability)
 */
function htmlToPlainText(html) {
    if (!html) return '';
    return html
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n\n')
        .replace(/<\/div>/gi, '\n')
        .replace(/<\/tr>/gi, '\n')
        .replace(/<\/li>/gi, '\n')
        .replace(/<li[^>]*>/gi, '  • ')
        .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '$2 ($1)')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

module.exports = { wrapEmail, htmlToPlainText };
