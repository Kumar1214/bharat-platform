/**
 * Email Service - Database Credentials Only
 * NO fallback to environment variables
 * All credentials must be set via Admin Dashboard → Settings → Credentials
 */

const nodemailer = require('nodemailer');
const credentialsLoader = require('../../services/credentialsLoader');
const logger = require('./logger');
const { formatCurrency } = require('../../utils/helpers');

let transporter = null;

/**
 * Initialize email transporter with database credentials
 * CRITICAL: Will fail if credentials not set in database
 */
const initTransporter = async () => {
  if (transporter) return transporter;

  // Load credentials from database ONLY (no env fallback)
  const host = await credentialsLoader.get('SMTP_HOST');
  const port = await credentialsLoader.get('SMTP_PORT');
  const user = await credentialsLoader.get('SMTP_USER');
  const pass = await credentialsLoader.get('SMTP_PASS');
  const secure = await credentialsLoader.get('SMTP_SECURE');

  // CRITICAL: Fail if credentials not configured
  if (!host || !user || !pass) {
    const error = new Error('SMTP credentials not configured in database. Please set them in Admin Dashboard → Settings → Credentials');
    logger.error('❌ ' + error.message);
    throw error;
  }

  transporter = nodemailer.createTransport({
    host: host,
    port: parseInt(port) || 587,
    secure: secure === 'true' || parseInt(port) == 465,
    auth: {
      user: user,
      pass: pass
    }
  });

  logger.info('✅ Email transporter initialized with database credentials');
  return transporter;
};

// Email templates
const templates = {
    donationReceived: (data) => ({
        subject: `Thank you for your donation to ${data.gaushalaName}! 🙏`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #F97316 0%, #FB923C 100%); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: white; padding: 30px; border: 1px solid #E5E7EB; }
        .amount { font-size: 2rem; font-weight: bold; color: #059669; text-align: center; margin: 20px 0; }
        .details { background: #F9FAFB; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E5E7EB; }
        .footer { background: #F9FAFB; padding: 20px; text-align: center; color: #6B7280; font-size: 0.875rem; border-radius: 0 0 12px 12px; }
        .button { display: inline-block; padding: 12px 24px; background: #059669; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0;">🙏 Thank You for Your Donation!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your kindness makes a difference</p>
        </div>
        <div class="content">
            <p>Dear ${data.donorName},</p>
            <p>We are deeply grateful for your generous donation to <strong>${data.gaushalaName}</strong>. Your contribution will help us continue our mission of protecting and caring for our sacred cows.</p>
            
            <div class="amount">${formatCurrency(data.amount, data.currency || 'INR')}</div>
            
            <div class="details">
                <h3 style="margin-top: 0;">Donation Details</h3>
                <div class="detail-row">
                    <span><strong>Donation ID:</strong></span>
                    <span>#${data.donationId}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Gaushala:</strong></span>
                    <span>${data.gaushalaName}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Amount:</strong></span>
                    <span>${formatCurrency(data.amount, data.currency || 'INR')}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Payment ID:</strong></span>
                    <span>${data.paymentId}</span>
                </div>
                <div class="detail-row" style="border: none;">
                    <span><strong>Date:</strong></span>
                    <span>${new Date(data.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
            </div>

            ${data.message ? `<p><strong>Your Message:</strong><br/><em>"${data.message}"</em></p>` : ''}

            <p>Your donation receipt has been generated and will be used for tax purposes. You can download it from your account dashboard.</p>

            <center>
                <a href="${process.env.FRONTEND_URL}/my-donations" class="button">View My Donations</a>
            </center>

            <p style="margin-top: 30px;">With gratitude,<br/><strong>Team Bharat</strong></p>
        </div>
        <div class="footer">
            <p>This is an automated email. Please do not reply to this message.</p>
            <p>© ${new Date().getFullYear()} Bharat International. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
        `
    }),

    donationToGaushala: (data) => ({
        subject: `New Donation Received - ${formatCurrency(data.amount, data.currency || 'INR')}`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: white; padding: 30px; border: 1px solid #E5E7EB; }
        .amount { font-size: 2rem; font-weight: bold; color: #059669; text-align: center; margin: 20px 0; }
        .details { background: #F9FAFB; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E5E7EB; }
        .footer { background: #F9FAFB; padding: 20px; text-align: center; color: #6B7280; font-size: 0.875rem; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0;">💰 New Donation Received!</h1>
        </div>
        <div class="content">
            <p>Dear ${data.gaushalaName} Team,</p>
            <p>You have received a new donation through the Bharat platform.</p>
            
            <div class="amount">${formatCurrency(data.amount, data.currency || 'INR')}</div>
            
            <div class="details">
                <h3 style="margin-top: 0;">Donation Details</h3>
                <div class="detail-row">
                    <span><strong>Donor Name:</strong></span>
                    <span>${data.donorName}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Donor Email:</strong></span>
                    <span>${data.donorEmail}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Donor Phone:</strong></span>
                    <span>${data.donorPhone || 'Not provided'}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Amount:</strong></span>
                    <span>${formatCurrency(data.amount, data.currency || 'INR')}</span>
                </div>
                <div class="detail-row" style="border: none;">
                    <span><strong>Date:</strong></span>
                    <span>${new Date(data.date).toLocaleDateString('en-IN')}</span>
                </div>
            </div>

            ${data.message ? `<p><strong>Donor's Message:</strong><br/><em>"${data.message}"</em></p>` : ''}

            <p><strong>Note:</strong> The funds will be released to your account after admin verification.</p>

            <p>Thank you for your service to cow welfare.</p>
        </div>
        <div class="footer">
            <p>© ${new Date().getFullYear()} Bharat International</p>
        </div>
    </div>
</body>
</html>
        `
    }),

    donationReleased: (data) => ({
        subject: `Donation Funds Released - ${formatCurrency(data.amount, data.currency || 'INR')}`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10B981; color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
        .content { background: white; padding: 30px; border: 1px solid #E5E7EB; }
        .amount { font-size: 2rem; font-weight: bold; color: #10B981; text-align: center; margin: 20px 0; }
        .details { background: #F9FAFB; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E5E7EB; }
        .footer { background: #F9FAFB; padding: 20px; text-align: center; color: #6B7280; font-size: 0.875rem; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0;">✅ Donation Funds Released!</h1>
        </div>
        <div class="content">
            <p>Dear ${data.gaushalaName} Team,</p>
            <p>Great news! The donation funds have been released and are now available in your account.</p>
            
            <div class="amount">${formatCurrency(data.amount, data.currency || 'INR')}</div>
            
            <div class="details">
                <h3 style="margin-top: 0;">Release Details</h3>
                <div class="detail-row">
                    <span><strong>Donation ID:</strong></span>
                    <span>#${data.donationId}</span>
                </div>
                <div class="detail-row">
                    <span><strong>Amount Released:</strong></span>
                    <span>${formatCurrency(data.amount, data.currency || 'INR')}</span>
                </div>
                <div class="detail-row" style="border: none;">
                    <span><strong>Release Date:</strong></span>
                    <span>${new Date().toLocaleDateString('en-IN')}</span>
                </div>
            </div>

            <p>The funds should reflect in your registered bank account within 3-5 business days.</p>
            <p>Thank you for your continued dedication to cow welfare.</p>
        </div>
        <div class="footer">
            <p>© ${new Date().getFullYear()} Bharat International</p>
        </div>
    </div>
</body>
</html>
        `
    })
};

// Send email function
const sendEmail = async (to, templateName, data) => {
    try {
        if (!templates[templateName]) {
            throw new Error(`Email template '${templateName}' not found`);
        }

        const template = templates[templateName](data);

        const mailOptions = {
            from: `"Bharat" <${process.env.SMTP_USER}>`,
            to,
            subject: template.subject,
            html: template.html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email sending failed:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Reset transporter cache - call after SMTP credentials are updated
 */
const resetTransporter = () => {
    transporter = null;
    console.log('✅ Email transporter reset — will reinitialize on next send');
};

module.exports = {
    sendEmail,
    resetTransporter,
    templates
};
