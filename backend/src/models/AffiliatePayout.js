const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AffiliatePayout = sequelize.define('AffiliatePayout', {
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
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'INR'
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'processing', 'completed', 'rejected', 'failed'),
        defaultValue: 'pending'
    },
    paymentMethod: {
        type: DataTypes.ENUM('upi', 'bank_transfer', 'paytm', 'amazon_pay', 'cheque', 'cash'),
        allowNull: true
    },
    // UPI Details
    upiId: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    upiName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    // Bank Transfer Details
    bankName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    bankAccountNumber: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    bankIfscCode: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    bankAccountName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    // Wallet Details
    walletPhone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    walletType: {
        type: DataTypes.ENUM('paytm', 'amazon_pay', 'phonepe', 'gpay'),
        allowNull: true
    },
    // Transaction Reference
    transactionId: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    transactionProof: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    // Request Details
    requestedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    processedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    completedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    rejectedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    rejectionReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    adminNotes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        onUpdate: DataTypes.NOW
    }
}, {
    tableName: 'affiliate_payouts',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['uuid']
        },
        {
            fields: ['affiliateId']
        },
        {
            fields: ['status']
        },
        {
            fields: ['paymentMethod']
        },
        {
            fields: ['requestedAt']
        }
    ]
});

module.exports = AffiliatePayout;
