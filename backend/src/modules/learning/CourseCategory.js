const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const CourseCategory = sequelize.define('CourseCategory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    slug: {
        type: DataTypes.STRING,
        unique: true
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'course_categories',
    timestamps: true,
    hooks: {
        beforeValidate: (category) => {
            if (category.name && (!category.slug || category.changed('name'))) {
                const slugify = require('../../shared/utils/slugGenerator');
                category.slug = slugify(category.name);
            }
        }
    }
});

module.exports = CourseCategory;
