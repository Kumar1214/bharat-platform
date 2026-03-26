const Assignment = require('../../models/Assignment');
const CourseProgress = require('../../models/CourseProgress');
const AssignmentSubmission = require('../../models/AssignmentSubmission');
const Course = require('../../models/Course');
const CourseLesson = require('../../models/CourseLesson');
const User = require('../identity/User');
const { Op } = require('sequelize');
const logger = require('../../utils/logger');

// @desc    Get all assignments
// @route   GET /api/v1/lms/assignments
// @access  Private (Admin/Instructor)
exports.getAssignments = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, courseId } = req.query;
        const query = {};

        if (courseId) query.courseId = courseId;
        if (search) {
            query.title = { [Op.like]: `%${search}%` };
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await Assignment.findAndCountAll({
            where: query,
            include: [
                { model: Course, as: 'course', attributes: ['id', 'title', 'slug'] },
                { model: CourseLesson, as: 'lesson', attributes: ['id', 'title'] }
            ],
            offset,
            limit: parseInt(limit),
            order: [['createdAt', 'DESC']]
        });

        // Manually add submission count for each assignment
        const data = await Promise.all(rows.map(async (assign) => {
            const submissions = await AssignmentSubmission.count({ where: { assignmentId: assign.id } });
            return { ...assign.toJSON(), submissions };
        }));

        res.status(200).json({
            success: true,
            count,
            data,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page)
        });
    } catch (error) {
        logger.error(`Error in getAssignments: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get single assignment
// @route   GET /api/v1/lms/assignments/:id
exports.getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id, {
            include: [
                { model: Course, as: 'course', attributes: ['id', 'title', 'slug'] },
                { model: CourseLesson, as: 'lesson', attributes: ['id', 'title'] }
            ]
        });

        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }

        res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Create assignment
// @route   POST /api/v1/lms/assignments
exports.createAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.create(req.body);
        res.status(201).json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Update assignment
// @route   PUT /api/v1/lms/assignments/:id
exports.updateAssignment = async (req, res) => {
    try {
        let assignment = await Assignment.findByPk(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Not found' });

        assignment = await assignment.update(req.body);
        res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Delete assignment
// @route   DELETE /api/v1/lms/assignments/:id
exports.deleteAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Not found' });

        await assignment.destroy();
        res.status(200).json({ success: true, message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get Course Progress
// @route   GET /api/v1/lms/progress
exports.getCourseProgress = async (req, res) => {
    try {
        const { page = 1, limit = 10, userId, courseId, search } = req.query;
        const query = {};

        if (userId) query.userId = userId;
        if (courseId) query.courseId = courseId;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await CourseProgress.findAndCountAll({
            where: query,
            include: [
                { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email', 'avatar'] },
                { model: Course, as: 'course', attributes: ['id', 'title', 'slug', 'thumbnail'] }
            ],
            offset,
            limit: parseInt(limit),
            order: [['lastAccessedAt', 'DESC']]
        });

        res.status(200).json({
            success: true,
            count,
            data: rows,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page)
        });
    } catch (error) {
        logger.error(`Error in getCourseProgress: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get Course Enrollments
// @route   GET /api/v1/lms/enrollments
exports.getCourseEnrollments = async (req, res) => {
    try {
        // Simply fetch progress records as enrollment proxy
        const enrollments = await CourseProgress.findAll({
            include: [
                { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'email'] },
                { model: Course, as: 'course', attributes: ['id', 'title'] }
            ]
        });
        res.status(200).json({ success: true, data: enrollments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Update Progress by Course and Lesson (for real-time tracking)
// @route   POST /api/v1/lms/progress/update
exports.updateProgressByCourse = async (req, res) => {
    try {
        const { courseId, lessonId, progress: progressValue, completed } = req.body;
        const userId = req.user.id;

        // Find or create progress record
        let [progress, created] = await CourseProgress.findOrCreate({
            where: { userId, courseId },
            defaults: {
                lessonId,
                progress: progressValue || 0,
                completed: completed || false,
                lastAccessedAt: new Date(),
                totalLessonsCompleted: completed ? 1 : 0
            }
        });

        if (!created) {
            const updateData = {
                lastAccessedAt: new Date(),
                lessonId: lessonId || progress.lessonId
            };

            if (progressValue !== undefined) updateData.progress = progressValue;
            
            // If marking as completed now but wasn't before
            if (completed && !progress.completed) {
                updateData.completed = true;
                updateData.completedAt = new Date();
                updateData.totalLessonsCompleted = progress.totalLessonsCompleted + 1;
            }

            // Sync total lesson count if provided or needed
            const totalLessons = await CourseLesson.count({ where: { courseId } });
            updateData.totalLessons = totalLessons;

            // Calculate progress percentage if not manually provided
            if (progressValue === undefined && totalLessons > 0) {
                updateData.progress = ((updateData.totalLessonsCompleted || progress.totalLessonsCompleted) / totalLessons) * 100;
            }

            progress = await progress.update(updateData);
        }

        res.status(200).json({ 
            success: true, 
            data: progress,
            message: created ? 'Progress created' : 'Progress updated'
        });
    } catch (error) {
        logger.error(`Error in updateProgressByCourse: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};
