const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const slugify = require('../shared/utils/slugGenerator');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uuid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [5, 255]
    }
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      is: /^[a-z0-9-]+$/
    }
  },
  shortDescription: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  requirements: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  whatLearn: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  targetAudience: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  level: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'all_levels'),
    defaultValue: 'beginner'
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en'
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'archived', 'pending_approval'),
    defaultValue: 'draft'
  },
  featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  trending: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  discountPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD'
  },
  duration: {
    type: DataTypes.INTEGER, // in hours
    allowNull: true
  },
  durationUnit: {
    type: DataTypes.ENUM('hours', 'days', 'weeks', 'months'),
    defaultValue: 'hours'
  },
  totalLessons: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalHours: {
    type: DataTypes.DECIMAL(8, 2),
    defaultValue: 0.00
  },
  previewImage: {
    type: DataTypes.STRING(1024),
    allowNull: true
  },
  previewVideo: {
    type: DataTypes.STRING(1024),
    allowNull: true
  },
  previewType: {
    type: DataTypes.ENUM('video', 'image', 'none'),
    defaultValue: 'none'
  },
  instructorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    }
  },
  subcategoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    }
  },
  childCategoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    }
  },
  languageId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'languages',
      key: 'id'
    }
  },

  revenue: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  certificateTemplate: {
    type: DataTypes.STRING,
    allowNull: true
  },
  hasCertificate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasAssignment: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasQuiz: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  hasLiveClass: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  maxStudents: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  enrollmentStart: {
    type: DataTypes.DATE,
    allowNull: true
  },
  enrollmentEnd: {
    type: DataTypes.DATE,
    allowNull: true
  },
  courseStart: {
    type: DataTypes.DATE,
    allowNull: true
  },
  courseEnd: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isFree: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  isPopular: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  isBestSeller: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00
  },
  ratingCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  enrolledStudents: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  completedStudents: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Analytics fields (used by analytics controller)
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  shares: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  bookmarks: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  faqs: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  includes: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  metaTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  metaDescription: {
    type: DataTypes.STRING,
    allowNull: true
  },
  metaKeywords: {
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
  tableName: 'courses',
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
      fields: ['status']
    },
    {
      fields: ['featured']
    },
    {
      fields: ['instructorId']
    },
    {
      fields: ['categoryId']
    },
    {
      fields: ['level']
    },
    {
      fields: ['language']
    }
  ],
  hooks: {
    beforeValidate: (course) => {
      if (course.title && (!course.slug || course.changed('title'))) {
        course.slug = slugify(course.title);
      }
    }
  }
});

module.exports = Course;

// Associations
const User = require('../modules/identity/User');
const CourseCurriculum = require('./CourseCurriculum');

Course.belongsTo(User, { foreignKey: 'instructorId', as: 'instructor' });
User.hasMany(Course, { foreignKey: 'instructorId', as: 'courses' });

Course.hasMany(CourseCurriculum, { foreignKey: 'courseId', as: 'curriculum' });
CourseCurriculum.belongsTo(Course, { foreignKey: 'courseId' });