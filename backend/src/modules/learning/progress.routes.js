const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../shared/middleware/protect');
const CourseProgress = require('../../models/CourseProgress');
const Course = require('../../models/Course');
const User = require('../identity/User');
const { Op } = require('sequelize');

// @desc    Get all course progress records
// @route   GET /api/v1/lms/progress
// @access  Private
const getProgresses = async (req, res) => {
    try {
        const { courseId, userId, completed, sort, page = 1, limit = 10 } = req.query;
        const where = {};

        // Restrict non-admins/instructors to their own progress
        if (req.user.role === 'learner') {
            where.userId = req.user.id;
        } else if (userId) {
            where.userId = userId;
        }

        if (courseId) where.courseId = courseId;
        if (completed !== undefined) where.completed = completed === 'true';

        let order = [['lastAccessedAt', 'DESC']];
        if (sort === 'oldest') order = [['lastAccessedAt', 'ASC']];
        if (sort === 'progress_desc') order = [['progress', 'DESC']];
        if (sort === 'progress_asc') order = [['progress', 'ASC']];

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        const { count, rows } = await CourseProgress.findAndCountAll({
            where,
            include: [
                { model: Course, as: 'course', attributes: ['id', 'title', 'previewImage'] },
                { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
            ],
            order,
            limit: limitNum,
            offset,
            distinct: true
        });

        res.status(200).json({
            success: true,
            count: rows.length,
            total: count,
            totalPages: Math.ceil(count / limitNum),
            currentPage: pageNum,
            data: rows
        });
    } catch (error) {
        console.error("Get Progress Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

router.get('/', protect, getProgresses);

module.exports = router;
