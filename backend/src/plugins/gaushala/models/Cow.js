const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Cow = sequelize.define('Cow', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        gaushalaId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        name: DataTypes.STRING,
        tagNumber: {
            type: DataTypes.STRING,
            unique: true
        },
        breed: DataTypes.STRING,
        age: DataTypes.INTEGER,
        gender: {
            type: DataTypes.ENUM('male', 'female'),
            defaultValue: 'female'
        },
        color: DataTypes.STRING,
        healthStatus: {
            type: DataTypes.ENUM('healthy', 'sick', 'recovering', 'critical'),
            defaultValue: 'healthy'
        },
        adoptionStatus: {
            type: DataTypes.ENUM('available', 'pending', 'adopted'),
            defaultValue: 'available'
        },
        monthlyAdoptionFee: {
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0
        },
        description: DataTypes.TEXT,
        images: {
            type: DataTypes.JSON,
            defaultValue: []
        },
        medicalHistory: {
            type: DataTypes.JSON,
            defaultValue: []
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        timestamps: true
    });

    return Cow;
};
