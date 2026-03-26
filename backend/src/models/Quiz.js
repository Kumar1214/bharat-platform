const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Quiz = sequelize.define('Quiz', {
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
    allowNull: true,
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
  timeLimit: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: true
  },
  maxAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  passingScore: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 70.00
  },
  shuffleQuestions: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  shuffleAnswers: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  showResults: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  showCorrectAnswers: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  showExplanation: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  randomQuestions: {
    type: DataTypes.INTEGER,
    allowNull: true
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
  tableName: 'quizzes',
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
      fields: ['isActive']
    }
  ]
});

module.exports = Quiz;