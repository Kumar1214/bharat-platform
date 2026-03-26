const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const PodcastCategory = sequelize.define('PodcastCategory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active'
    }
}, {
    tableName: '"PodcastCategories"',
    freezeTableName: true,
    timestamps: true
});

module.exports = PodcastCategory;
