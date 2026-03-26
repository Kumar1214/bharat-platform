const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

/**
 * CourseEnrollment — proper relational join table
 * Replaces the JSON enrolledCourses column on the User model.
 *
 * Benefits at scale:
 *  - O(log n) lookup by userId or courseId (indexed)
 *  - Enforced uniqueness: one row per user per course
 *  - Avoids full-table scans that the JSON approach required
 */
const CourseEnrollment = sequelize.define('CourseEnrollment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'user_id',
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
    },
    courseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'course_id',
        references: { model: 'courses', key: 'id' },
        onDelete: 'CASCADE',
    },
    progress: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0.0,
        validate: { min: 0, max: 100 },
    },
    completedLessons: {
        type: DataTypes.JSON,
        field: 'completed_lessons',
        defaultValue: [],
    },
    enrolledAt: {
        type: DataTypes.DATE,
        field: 'enrolled_at',
        defaultValue: DataTypes.NOW,
    },
    completedAt: {
        type: DataTypes.DATE,
        field: 'completed_at',
        allowNull: true,
    },
}, {
    tableName: '"CourseEnrollments"',
    freezeTableName: true,
    timestamps: true,
    indexes: [
        // Composite unique — one enrollment per user per course
        { unique: true, fields: ['user_id', 'course_id'], name: 'uq_enrollment_user_course' },
        // Lookup all courses for a user (learner dashboard)
        { fields: ['user_id'], name: 'idx_enrollment_user' },
        // Lookup all students in a course (instructor analytics)
        { fields: ['course_id'], name: 'idx_enrollment_course' },
    ],
});

module.exports = CourseEnrollment;
