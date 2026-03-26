const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const Attribute = sequelize.define('Attribute', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    values: {
        type: DataTypes.JSON, // Stores array of attribute values (e.g., ["Red", "Blue", "Green"])
        defaultValue: [],
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('variant', 'specification'),
        defaultValue: 'specification'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    timestamps: true
});

module.exports = Attribute;
