const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Adoption = sequelize.define('Adoption', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        cowId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        adopterId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        gaushalaId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        duration: {
            type: DataTypes.INTEGER, // in months
            allowNull: false
        },
        monthlyAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        totalAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        startDate: DataTypes.DATE,
        endDate: DataTypes.DATE,
        status: {
            type: DataTypes.ENUM('pending', 'active', 'completed', 'cancelled', 'rejected'),
            defaultValue: 'pending'
        },
        paymentStatus: {
            type: DataTypes.ENUM('pending', 'partial', 'completed'),
            defaultValue: 'pending'
        },
        notes: DataTypes.TEXT
    }, {
        timestamps: true
    });

    return Adoption;
};
