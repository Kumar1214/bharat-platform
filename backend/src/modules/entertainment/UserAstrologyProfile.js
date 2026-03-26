const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');
const User = require('../identity/User');

const UserAstrologyProfile = sequelize.define('UserAstrologyProfile', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: User,
            key: 'id'
        }
    },
    // Birth Details
    dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    timeOfBirth: {
        type: DataTypes.TIME,
        allowNull: true
    },
    placeOfBirth: {
        type: DataTypes.STRING,
        allowNull: true
    },
    latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true
    },
    longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true
    },
    timezone: {
        type: DataTypes.STRING,
        defaultValue: 'Asia/Kolkata'
    },
    // Calculated Astrological Data
    sunSign: {
        type: DataTypes.STRING,
        allowNull: true
    },
    moonSign: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ascendant: {
        type: DataTypes.STRING,
        allowNull: true
    },
    nakshatra: {
        type: DataTypes.STRING,
        allowNull: true
    },
    // Preferences
    preferredLanguage: {
        type: DataTypes.STRING,
        defaultValue: 'en'
    },
    notificationPreferences: {
        type: DataTypes.JSON,
        defaultValue: {
            dailyHoroscope: true,
            weeklyHoroscope: false,
            monthlyHoroscope: false,
            specialEvents: true
        }
    },
    // Subscription Details
    subscriptionTier: {
        type: DataTypes.ENUM('free', 'basic', 'premium', 'elite'),
        defaultValue: 'free'
    },
    subscriptionExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    // Additional Data
    savedRemedies: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    favoriteAstrologers: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    consultationHistory: {
        type: DataTypes.JSON,
        defaultValue: []
    }
}, {
    timestamps: true,
    indexes: [
        {
            fields: ['userId']
        },
        {
            fields: ['subscriptionTier']
        }
    ]
});

UserAstrologyProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(UserAstrologyProfile, { foreignKey: 'userId', as: 'astrologyProfile' });

module.exports = UserAstrologyProfile;
