const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AssignmentSubmission = sequelize.define('AssignmentSubmission', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  assignmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'assignments',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  submission: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  files: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  submittedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  isLate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  grade: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  graderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  gradedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  feedback: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('submitted', 'graded', 'returned'),
    defaultValue: 'submitted'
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
  tableName: 'assignment_submissions',
  timestamps: true,
  indexes: [
    {
      fields: ['assignmentId']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['graderId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['submittedAt']
    }
  ]
});

module.exports = AssignmentSubmission;
const User = require('../modules/identity/User');
const Assignment = require('./Assignment');

AssignmentSubmission.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
Assignment.hasMany(AssignmentSubmission, { foreignKey: 'assignmentId', as: 'submissions' });

AssignmentSubmission.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(AssignmentSubmission, { foreignKey: 'userId', as: 'submissions' });

AssignmentSubmission.belongsTo(User, { foreignKey: 'graderId', as: 'grader' });