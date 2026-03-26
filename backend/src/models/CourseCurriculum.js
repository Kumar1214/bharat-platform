const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CourseCurriculum = sequelize.define('CourseCurriculum', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  sectionTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  sectionDescription: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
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
  tableName: 'course_curriculums',
  timestamps: true,
  indexes: [
    {
      fields: ['courseId']
    },
    {
      fields: ['sortOrder']
    }
  ]
});

module.exports = CourseCurriculum;

// Associations
const CourseLesson = require('./CourseLesson');
CourseCurriculum.hasMany(CourseLesson, { foreignKey: 'curriculumId', as: 'lessons' });
CourseLesson.belongsTo(CourseCurriculum, { foreignKey: 'curriculumId' });