const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Gaushala = sequelize.define('Gaushala', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: DataTypes.TEXT,
        address: DataTypes.TEXT,
        city: DataTypes.STRING,
        state: DataTypes.STRING,
        pincode: DataTypes.STRING,
        phone: DataTypes.STRING,
        email: DataTypes.STRING,
        website: DataTypes.STRING,
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        capacity: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        currentOccupancy: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        registrationNumber: DataTypes.STRING,
        gstNumber: DataTypes.STRING,
        panNumber: DataTypes.STRING,
        is80GRegistered: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        images: {
            type: DataTypes.JSON,
            defaultValue: []
        },
        facilities: {
            type: DataTypes.JSON,
            defaultValue: []
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        isVerified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    }, {
        timestamps: true
    });

    return Gaushala;
};
