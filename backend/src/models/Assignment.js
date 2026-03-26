const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Assignment = sequelize.define('Assignment', {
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
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  lessonId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'course_lessons',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  maxPoints: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  allowLateSubmission: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  lateSubmissionPenalty: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00
  },
  submissionType: {
    type: DataTypes.ENUM('file', 'text', 'link', 'both'),
    defaultValue: 'file'
  },
  maxFileSize: {
    type: DataTypes.INTEGER, // in MB
    defaultValue: 10
  },
  allowedFileTypes: {
    type: DataTypes.JSON,
    defaultValue: ['pdf', 'doc', 'docx', 'txt', 'zip']
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0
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
  tableName: 'assignments',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['uuid']
    },
    {
      fields: ['courseId']
    },
    {
      fields: ['lessonId']
    },
    {
      fields: ['dueDate']
    },
    {
      fields: ['isActive']
    }
  ]
});

module.exports = Assignment;

// Associations
const Course = require('./Course');
const CourseLesson = require('./CourseLesson');

Assignment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Assignment.belongsTo(CourseLesson, { foreignKey: 'lessonId', as: 'lesson' });