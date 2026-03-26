const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Coupon = sequelize.define('Coupon', {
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
  code: {
    type: DataTypes.STRING,
    allowNull: false,
    allowNull: false,
    validate: {
      len: [3, 50]
    }
  },
  type: {
    type: DataTypes.ENUM('percent', 'fixed_cart', 'fixed_product'),
    defaultValue: 'percent'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  minimumAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00
  },
  maximumAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  usageLimit: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  usageLimitPerUser: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  usedCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isRecurring: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  recurringInterval: {
    type: DataTypes.ENUM('day', 'week', 'month', 'year'),
    allowNull: true
  },
  recurringDuration: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  appliesTo: {
    type: DataTypes.ENUM('all', 'specific_products', 'specific_categories', 'specific_users'),
    defaultValue: 'all'
  },
  productIds: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  categoryIds: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  userIds: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  excludeSaleItems: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  freeShipping: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'expired'),
    defaultValue: 'inactive'
  },
  description: {
    type: DataTypes.TEXT,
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
  tableName: 'coupons',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['uuid']
    },
    {
      unique: true,
      fields: ['code']
    },
    {
      fields: ['status']
    },
    {
      fields: ['startDate']
    },
    {
      fields: ['endDate']
    }
  ]
});

module.exports = Coupon;