const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const SentinelAlert = sequelize.define('SentinelAlert', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    type: {
        type: DataTypes.ENUM('info', 'warning', 'error', 'success'),
        defaultValue: 'info'
    },
    source: {
        type: DataTypes.STRING, // e.g., 'database', 'api', 'system', 'security'
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    data: {
        type: DataTypes.JSON, // Store metrics (CPU %, Latency ms)
        defaultValue: {}
    },
    isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    resolvedAt: {
        type: DataTypes.DATE
    }
}, {
    tableName: 'sentinel_alerts',
    timestamps: true,
    indexes: [
        {
            fields: ['isRead']
        },
        {
            fields: ['createdAt']
        }
    ]
});

module.exports = SentinelAlert;
