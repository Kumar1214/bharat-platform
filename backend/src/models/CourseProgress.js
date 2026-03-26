const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CourseProgress = sequelize.define('CourseProgress', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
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
  progress: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  lastAccessedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  timeSpent: {
    type: DataTypes.INTEGER, // in seconds
    defaultValue: 0
  },
  totalLessonsCompleted: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalLessons: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  quizScores: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  assignmentSubmissions: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  certificateIssued: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  certificateIssuedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  certificateSerial: {
    type: DataTypes.STRING,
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
  tableName: 'course_progress',
  timestamps: true,
  indexes: [
    // Composite unique — one progress row per user per course (critical for data integrity)
    { unique: true, fields: ['userId', 'courseId'], name: 'idx_progress_user_course_unique' },
    { fields: ['userId'], name: 'idx_progress_user' },
    { fields: ['courseId'], name: 'idx_progress_course' },
    { fields: ['lessonId'], name: 'idx_progress_lesson' },
    // Instructor analytics: find all completed students in a course
    { fields: ['courseId', 'completed'], name: 'idx_progress_course_completed' },
    // Learner: their progress across all courses sorted by last activity
    { fields: ['userId', 'lastAccessedAt'], name: 'idx_progress_user_last_accessed' },
  ]
});

module.exports = CourseProgress;

// Associations
const User = require('../modules/identity/User');
const Course = require('./Course');

CourseProgress.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(CourseProgress, { foreignKey: 'userId', as: 'progress' });

CourseProgress.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Course.hasMany(CourseProgress, { foreignKey: 'courseId', as: 'studentProgress' });