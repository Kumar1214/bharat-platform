const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');
const User = require('../identity/User');
const GaushalaProfile = require('./GaushalaProfile');

const Donation = sequelize.define('Donation', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    currency: {
        type: DataTypes.STRING,
        defaultValue: 'INR'
    },
    donorName: {
        type: DataTypes.STRING
    },
    donorEmail: {
        type: DataTypes.STRING
    },
    donorPhone: {
        type: DataTypes.STRING
    },
    message: {
        type: DataTypes.TEXT
    },
    gaushalaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: GaushalaProfile,
            key: 'id'
        }
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'id'
        },
        allowNull: true
    },
    orderId: { // Razorpay Order ID
        type: DataTypes.STRING,
        unique: true
    },
    paymentId: { // Razorpay Payment ID
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.ENUM('initiated', 'completed', 'failed', 'released'),
        defaultValue: 'initiated'
    },
    certificateSent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: true
});

Donation.belongsTo(GaushalaProfile, { foreignKey: 'gaushalaId', as: 'gaushala' });
Donation.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = Donation;
