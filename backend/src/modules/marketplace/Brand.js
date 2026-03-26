const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const Brand = sequelize.define('Brand', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true
        }
    },
    uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    logo: {
        type: DataTypes.STRING,
        comment: 'URL to brand logo'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'brands',
    timestamps: true
});

module.exports = Brand;
