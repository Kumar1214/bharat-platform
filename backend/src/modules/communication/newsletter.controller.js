const User = require('../identity/User');
const { sendEmail } = require('../../shared/services/email.service');
const { Op } = require('sequelize');

/**
 * Send Bulk Email with full shortcode replacement + unsubscribe filtering
 */
const sendBulkEmail = async (req, res) => {
    try {
        const { role, subject, message, templateId } = req.body;

        if (!subject || !message) {
            return res.status(400).json({ success: false, message: 'Subject and content are required' });
        }

        // Build query — filter by role + only subscribed users
        let query = { isEmailSubscribed: true };
        if (role && role !== 'all') {
            const allowedRoles = ['user', 'vendor', 'admin', 'author', 'instructor', 'gaushala_owner', 'artist', 'astrologer'];
            if (!allowedRoles.includes(role)) {
                return res.status(400).json({ success: false, message: 'Invalid role' });
            }
            query.role = role;
        }

        // Fetch users (subscribed only)
        const users = await User.findAll({
            where: query,
            attributes: ['id', 'email', 'name', 'role', 'mobile']
        });

        // Count unsubscribed for transparency
        const unsubCount = await User.count({
            where: { ...query, isEmailSubscribed: false }
        });

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No subscribed users found for this audience',
                skippedUnsubscribed: unsubCount
            });
        }

        console.log(`📧 Starting bulk email to ${users.length} subscribed users (${unsubCount} unsubscribed skipped). Subject: ${subject}`);

        // Respond immediately — process in background
        res.json({
            success: true,
            message: `Bulk email started for ${users.length} subscribed recipients.`,
            recipientCount: users.length,
            skippedUnsubscribed: unsubCount
        });

        // Background processing with full shortcode replacement
        (async () => {
            let sentCount = 0;
            let failedCount = 0;
            const BATCH_SIZE = 3; // Conservative to avoid SMTP rate limits
            const BATCH_DELAY = 500; // 500ms between batches

            for (let i = 0; i < users.length; i += BATCH_SIZE) {
                const batch = users.slice(i, i + BATCH_SIZE);

                await Promise.all(batch.map(async (user) => {
                    try {
                        await sendEmail({
                            to: user.email,
                            subject: subject,
                            html: message,
                            context: {
                                user: {
                                    id: user.id,
                                    name: user.name,
                                    email: user.email,
                                    role: user.role,
                                    mobile: user.mobile
                                }
                            }
                            // shortcodes + wrapper applied automatically by email.service.js
                        });
                        sentCount++;
                    } catch (err) {
                        console.error(`❌ Failed to email ${user.email}:`, err.message);
                        failedCount++;
                    }
                }));

                // Throttle between batches
                if (i + BATCH_SIZE < users.length) {
                    await new Promise(r => setTimeout(r, BATCH_DELAY));
                }
            }

            console.log(`📧 Bulk email complete. Sent: ${sentCount}, Failed: ${failedCount}`);
        })();

    } catch (error) {
        console.error('Bulk email error:', error);
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: 'Server error processing bulk email' });
        }
    }
};

module.exports = { sendBulkEmail };
