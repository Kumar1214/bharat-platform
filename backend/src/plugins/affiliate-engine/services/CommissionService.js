const Affiliate = require('../../../models/Affiliate');
const AffiliateCommission = require('../../../models/AffiliateCommission');
const AffiliateTracking = require('../../../models/AffiliateTracking');
const Order = require('../../../models/Order');
const logger = require('../../../utils/logger');

class CommissionService {
    /**
     * Process commission for a completed order
     * @param {number} orderId - ID of the order
     */
    static async processOrderCommission(orderId) {
        try {
            const order = await Order.findByPk(orderId);
            if (!order) {
                logger.warn(`CommissionService: Order ${orderId} not found`);
                return;
            }

            // Check if order has an affiliate associated
            const affiliateCode = order.affiliateId;
            if (!affiliateCode) {
                return;
            }

            // Find affiliate
            const affiliate = await Affiliate.findOne({
                where: { affiliateCode, status: 'approved' }
            });

            if (!affiliate) {
                logger.warn(`CommissionService: Affiliate ${affiliateCode} not found or not approved`);
                return;
            }

            // Check if commission already exists for this order
            const existingCommission = await AffiliateCommission.findOne({
                where: { orderId: order.id }
            });

            if (existingCommission) {
                logger.info(`CommissionService: Commission already exists for order ${orderId}`);
                return;
            }

            // Calculate commission
            let commissionAmount = 0;
            const orderAmount = parseFloat(order.totalAmount);

            if (affiliate.commissionType === 'percentage') {
                commissionAmount = (orderAmount * parseFloat(affiliate.commissionRate)) / 100;
            } else {
                commissionAmount = parseFloat(affiliate.commissionRate);
            }

            // Create commission record
            const commission = await AffiliateCommission.create({
                affiliateId: affiliate.id,
                orderId: order.id,
                orderAmount: orderAmount,
                commissionAmount,
                commissionRate: affiliate.commissionRate,
                commissionType: affiliate.commissionType,
                conversionDate: new Date(),
                status: 'confirmed'
            });

            // Update affiliate totals
            await affiliate.update({
                totalConversions: affiliate.totalConversions + 1,
                totalCommissionEarned: parseFloat(affiliate.totalCommissionEarned) + commissionAmount,
                lastCommissionAt: new Date()
            });

            // Update tracking record if exists
            await AffiliateTracking.update({
                isConverted: true,
                convertedAt: new Date(),
                orderId: order.id,
                orderAmount: orderAmount,
                commissionAmount: commissionAmount,
                status: 'sale'
            }, {
                where: {
                    affiliateId: affiliate.id,
                    ip: order.ip, // Try to match by IP if trackingId is not stored in order
                    status: 'click'
                },
                limit: 1,
                order: [['clickDate', 'DESC']]
            });

            logger.info(`CommissionService: Successfully processed commission of ${commissionAmount} for affiliate ${affiliateCode}`);
            return commission;

        } catch (error) {
            logger.error(`CommissionService Error: ${error.message}`);
            throw error;
        }
    }
}

module.exports = CommissionService;
