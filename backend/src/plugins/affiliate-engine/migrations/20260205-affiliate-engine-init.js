const { DataTypes } = require('sequelize');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Create Affiliates Table if doesn't exist
        await queryInterface.createTable('affiliates', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            uuid: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                allowNull: false,
                unique: true
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                }
            },
            affiliateCode: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            commissionRate: {
                type: DataTypes.DECIMAL(5, 2),
                defaultValue: 0.00
            },
            commissionType: {
                type: DataTypes.ENUM('percentage', 'fixed'),
                defaultValue: 'percentage'
            },
            status: {
                type: DataTypes.ENUM('pending', 'approved', 'rejected', 'suspended'),
                defaultValue: 'pending'
            },
            totalClicks: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            totalConversions: {
                type: DataTypes.INTEGER,
                defaultValue: 0
            },
            totalCommissionEarned: {
                type: DataTypes.DECIMAL(10, 2),
                defaultValue: 0.00
            },
            totalCommissionPaid: {
                type: DataTypes.DECIMAL(10, 2),
                defaultValue: 0.00
            },
            paymentThreshold: {
                type: DataTypes.DECIMAL(10, 2),
                defaultValue: 100.00
            },
            paymentMethod: {
                type: DataTypes.STRING,
                allowNull: true
            },
            paymentDetails: {
                type: DataTypes.JSON,
                defaultValue: {}
            },
            referralUrl: {
                type: DataTypes.STRING,
                allowNull: true
            },
            termsAccepted: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            joinedAt: {
                type: DataTypes.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            lastCommissionAt: {
                type: DataTypes.DATE,
                allowNull: true
            },
            createdAt: {
                type: DataTypes.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updatedAt: {
                type: DataTypes.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Create Affiliate Tracking Table
        await queryInterface.createTable('affiliate_tracking', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            uuid: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                allowNull: false,
                unique: true
            },
            affiliateId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'affiliates',
                    key: 'id'
                }
            },
            trackingId: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            },
            campaign: { type: DataTypes.STRING, allowNull: true },
            source: { type: DataTypes.STRING, allowNull: true },
            medium: { type: DataTypes.STRING, allowNull: true },
            content: { type: DataTypes.STRING, allowNull: true },
            term: { type: DataTypes.STRING, allowNull: true },
            ip: { type: DataTypes.STRING, allowNull: true },
            userAgent: { type: DataTypes.STRING, allowNull: true },
            referrer: { type: DataTypes.STRING, allowNull: true },
            landingPage: { type: DataTypes.STRING, allowNull: false },
            clickDate: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
            conversionDate: { type: DataTypes.DATE, allowNull: true },
            orderId: { type: DataTypes.INTEGER, allowNull: true },
            orderAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
            commissionAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
            status: { type: DataTypes.ENUM('click', 'lead', 'sale', 'cancelled'), defaultValue: 'click' },
            isConverted: { type: DataTypes.BOOLEAN, defaultValue: false },
            convertedAt: { type: DataTypes.DATE, allowNull: true },
            cookieDuration: { type: DataTypes.INTEGER, defaultValue: 30 },
            expiresAt: { type: DataTypes.DATE, allowNull: true },
            createdAt: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
            updatedAt: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
        });

        // Create Affiliate Commissions Table
        await queryInterface.createTable('affiliate_commissions', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            uuid: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                allowNull: false,
                unique: true
            },
            affiliateId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: 'affiliates', key: 'id' }
            },
            orderId: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            orderAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
            commissionAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
            commissionRate: { type: DataTypes.STRING, allowNull: false },
            commissionType: { type: DataTypes.STRING, defaultValue: 'percentage' },
            status: { type: DataTypes.ENUM('pending', 'confirmed', 'paid', 'cancelled'), defaultValue: 'pending' },
            conversionDate: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
            paidAt: { type: DataTypes.DATE, allowNull: true },
            createdAt: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
            updatedAt: { type: DataTypes.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
        });
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.dropTable('affiliate_commissions');
        await queryInterface.dropTable('affiliate_tracking');
        await queryInterface.dropTable('affiliates');
    }
};
