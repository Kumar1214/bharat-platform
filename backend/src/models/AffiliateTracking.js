const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AffiliateTracking = sequelize.define('AffiliateTracking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uuid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    unique: true
  },
  affiliateId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'affiliates',
      key: 'id'
    }
  },
  trackingId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  campaign: {
    type: DataTypes.STRING,
    allowNull: true
  },
  source: {
    type: DataTypes.STRING,
    allowNull: true
  },
  medium: {
    type: DataTypes.STRING,
    allowNull: true
  },
  content: {
    type: DataTypes.STRING,
    allowNull: true
  },
  term: {
    type: DataTypes.STRING,
    allowNull: true
  },
  ip: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true
  },
  referrer: {
    type: DataTypes.STRING,
    allowNull: true
  },
  landingPage: {
    type: DataTypes.STRING,
    allowNull: false
  },
  clickDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  conversionDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'orders',
      key: 'id'
    }
  },
  orderAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  commissionAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('click', 'lead', 'sale', 'cancelled'),
    defaultValue: 'click'
  },
  isConverted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  convertedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cookieDuration: {
    type: DataTypes.INTEGER,
    defaultValue: 30 // days
  },
  expiresAt: {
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
  tableName: 'affiliate_tracking',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['uuid']
    },
    {
      unique: true,
      fields: ['trackingId']
    },
    {
      fields: ['affiliateId']
    },
    {
      fields: ['orderId']
    },
    {
      fields: ['clickDate']
    },
    {
      fields: ['expiresAt']
    }
  ]
});

module.exports = AffiliateTracking;