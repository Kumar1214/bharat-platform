const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const Kundali = sequelize.define('Kundali', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Allow anonymous kundali generation
        references: {
            model: 'users',
            key: 'id'
        }
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        defaultValue: 'male'
    },
    birthData: {
        type: DataTypes.JSON,
        allowNull: false,
        // { dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude, timezone }
    },
    chartData: {
        type: DataTypes.JSON,
        allowNull: false,
        // Complete chart calculations: planets, houses, dashas, etc.
    },
    isPremium: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    shareToken: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
        // For public sharing: /kundali/share/:token
    },
    viewCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    timestamps: true,
    indexes: [
        { fields: ['userId'] },
        { fields: ['shareToken'] }
    ]
});

module.exports = Kundali;
