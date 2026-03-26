const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Affiliate = sequelize.define('Affiliate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uuid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  affiliateCode: {
    type: DataTypes.STRING,
    allowNull: false,
    allowNull: false,
  },
  commissionRate: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00
  },
  commissionType: {
    type: DataTypes.ENUM('percentage', 'fixed'),
    defaultValue: 'percentage'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'suspended'),
    defaultValue: 'pending'
  },
  totalClicks: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalConversions: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalCommissionEarned: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  totalCommissionPaid: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  paymentThreshold: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 100.00
  },
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: true
  },
  paymentDetails: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  referralUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  termsAccepted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  joinedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  lastCommissionAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    onUpdate: DataTypes.NOW
  }
}, {
  tableName: 'affiliates',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['uuid']
    },
    {
      unique: true,
      fields: ['affiliateCode']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = Affiliate;