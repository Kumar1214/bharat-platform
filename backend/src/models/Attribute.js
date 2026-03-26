const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Attribute = sequelize.define('Attribute', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      is: /^[a-z0-9-]+$/
    }
  },
  type: {
    type: DataTypes.ENUM('select', 'radio', 'checkbox', 'text', 'color', 'image'),
    defaultValue: 'select'
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isVisible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isFilterable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isComparable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isUsedForVariation: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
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
  tableName: 'attributes',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['uuid']
    },
    {
      unique: true,
      fields: ['slug']
    },
    {
      fields: ['isVisible']
    },
    {
      fields: ['isFilterable']
    },
    {
      fields: ['sortOrder']
    }
  ]
});

module.exports = Attribute;