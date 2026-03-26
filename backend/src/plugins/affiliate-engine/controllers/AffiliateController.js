const Affiliate = require('../../../models/Affiliate');
const AffiliateTracking = require('../../../models/AffiliateTracking');
const AffiliateCommission = require('../../../models/AffiliateCommission');
const Order = require('../../../models/Order');
const User = require('../../../modules/identity/User');
const { generateReferralCode } = require('../../../utils/helpers');
const logger = require('../../../utils/logger');
const { Op } = require('sequelize');

exports.getAffiliateDashboard = async (req, res) => {
    try {
        const affiliate = await Affiliate.findOne({
            where: { userId: req.user.id }
        });

        if (!affiliate) {
            return res.status(404).json({
                success: false,
                message: 'Affiliate account not found'
            });
        }

        // Stats calculation
        const stats = {
            totalClicks: affiliate.totalClicks,
            totalConversions: affiliate.totalConversions,
            totalCommissionEarned: parseFloat(affiliate.totalCommissionEarned),
            totalCommissionPaid: parseFloat(affiliate.totalCommissionPaid),
            pendingCommission: 0,
            availableForPayout: 0,
            approved: affiliate.status === 'approved'
        };

        const pendingCommissions = await AffiliateCommission.findAll({
            where: { affiliateId: affiliate.id, status: 'pending' }
        });

        stats.pendingCommission = pendingCommissions.reduce((sum, c) => sum + parseFloat(c.commissionAmount), 0);

        const unpaidCommissions = await AffiliateCommission.findAll({
            where: { affiliateId: affiliate.id, status: { [Op.in]: ['confirmed', 'pending'] } }
        });

        const totalUnpaid = unpaidCommissions.reduce((sum, c) => sum + parseFloat(c.commissionAmount), 0);
        stats.availableForPayout = totalUnpaid >= affiliate.paymentThreshold ? totalUnpaid : 0;

        res.status(200).json({
            success: true,
            data: { affiliate, stats }
        });
    } catch (error) {
        logger.error(`[AffiliateEngine] Dashboard Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.applyForAffiliate = async (req, res) => {
    try {
        const existing = await Affiliate.findOne({ where: { userId: req.user.id } });
        if (existing) {
            return res.status(400).json({ success: false, message: 'Application already exists' });
        }

        const affiliateCode = await generateReferralCode();
        const affiliate = await Affiliate.create({
            userId: req.user.id,
            affiliateCode,
            status: 'pending',
            commissionRate: 10.00, // Default 10%
            commissionType: 'percentage'
        });

        res.status(201).json({ success: true, data: affiliate });
    } catch (error) {
        logger.error(`[AffiliateEngine] Application Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getLinks = async (req, res) => {
    try {
        const affiliate = await Affiliate.findOne({ where: { userId: req.user.id } });
        if (!affiliate) return res.status(404).json({ success: false, message: 'Affiliate not found' });

        const baseUrl = process.env.CLIENT_URL || 'https://bharatworld.org';
        const links = [
            { name: 'Homepage', url: `${baseUrl}?ref=${affiliate.affiliateCode}` },
            { name: 'Shop', url: `${baseUrl}/shop?ref=${affiliate.affiliateCode}` },
            { name: 'Courses', url: `${baseUrl}/courses?ref=${affiliate.affiliateCode}` }
        ];

        res.status(200).json({ success: true, data: links });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
