const path = require('path');
const logger = require('../../utils/logger');
const cookieParser = require('cookie-parser');
const { v4: uuidv4 } = require('uuid');
const eventBus = require('../../utils/EventBus');
const CommissionService = require('./services/CommissionService');

module.exports = async (app, sequelize) => {
    logger.info('Affiliate Engine: Initializing...');

    // Subscribe to Order Completed Event
    eventBus.on(eventBus.ORDER_COMPLETED, async ({ order }) => {
        try {
            logger.info(`Affiliate Engine: Processing commission for order ${order.orderId}`);
            await CommissionService.processOrderCommission(order.id);
        } catch (err) {
            logger.error(`Affiliate Engine Error: ${err.message}`);
        }
    });

    // Use cookie-parser if not already present
    app.use(cookieParser());

    // Referral Tracking Middleware
    app.use(async (req, res, next) => {
        // Exclude static files and API calls that don't need tracking
        if (req.path.includes('/static') || req.path.includes('/assets')) {
            return next();
        }

        const { ref, utm_campaign, utm_source, utm_medium } = req.query;

        if (ref) {
            // Store referral code in a cookie for 30 days
            const cookieOptions = {
                maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'Lax'
            };

            res.cookie('affiliate_ref', ref, cookieOptions);

            // Track click in database
            try {
                const Affiliate = require('../../models/Affiliate');
                const AffiliateTracking = require('../../models/AffiliateTracking');

                const affiliate = await Affiliate.findOne({ where: { affiliateCode: ref, status: 'approved' } });

                if (affiliate) {
                    await AffiliateTracking.create({
                        affiliateId: affiliate.id,
                        trackingId: `trc-${uuidv4().substring(0, 8)}`,
                        ip: req.ip,
                        userAgent: req.get('User-Agent'),
                        referrer: req.get('Referer'),
                        landingPage: req.originalUrl,
                        campaign: utm_campaign,
                        source: utm_source,
                        medium: utm_medium,
                        status: 'click',
                        clickDate: new Date(),
                        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    });

                    // Increment total clicks
                    await affiliate.increment('totalClicks');
                    logger.info(`Affiliate Engine: Tracked click for ${ref} (ID: ${affiliate.id})`);
                }
            } catch (err) {
                logger.error(`Affiliate Engine: Error tracking click: ${err.message}`);
            }
        }
        next();
    });

    logger.info('Affiliate Engine: Referral tracking active.');
};
