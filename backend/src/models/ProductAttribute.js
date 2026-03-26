const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProductAttribute = sequelize.define('ProductAttribute', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    }
  },
  attributeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'attributes',
      key: 'id'
    }
  },
  attributeValueId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'attribute_values',
      key: 'id'
    }
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'product_attributes',
  timestamps: true,
  indexes: [
    {
      fields: ['productId']
    },
    {
      fields: ['attributeId']
    },
    {
      fields: ['attributeValueId']
    },
    {
      fields: ['isDefault']
    }
  ]
});

module.exports = ProductAttribute;