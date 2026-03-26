const Assignment = require('../../models/Assignment');
const Course = require('../../models/Course');
const CourseLesson = require('../../models/CourseLesson');
const { Op } = require('sequelize');

// @desc    Get all assignments
// @route   GET /api/v1/lms/assignments
// @access  Private (Instructor/Admin)
exports.getAssignments = async (req, res) => {
    try {
        const { courseId, lessonId, search, sort, page = 1, limit = 10 } = req.query;
        const where = {};

        if (courseId) where.courseId = courseId;
        if (lessonId) where.lessonId = lessonId;
        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        let order = [['createdAt', 'DESC']];
        if (sort === 'oldest') order = [['createdAt', 'ASC']];
        if (sort === 'dueDate_asc') order = [['dueDate', 'ASC']];
        if (sort === 'dueDate_desc') order = [['dueDate', 'DESC']];

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        const { count, rows } = await Assignment.findAndCountAll({
            where,
            include: [
                { model: Course, as: 'course', attributes: ['id', 'title'] },
                { model: CourseLesson, as: 'lesson', attributes: ['id', 'title'] }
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
        console.error("Get Assignments Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// @desc    Get single assignment
// @route   GET /api/v1/lms/assignments/:id
// @access  Private
exports.getAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id, {
            include: [
                { model: Course, as: 'course', attributes: ['id', 'title', 'instructorId'] },
                { model: CourseLesson, as: 'lesson', attributes: ['id', 'title'] }
            ]
        });

        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }

        res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        console.error("Get Assignment Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// @desc    Create assignment
// @route   POST /api/v1/lms/assignments
// @access  Private (Instructor/Admin)
exports.createAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.create(req.body);

        res.status(201).json({ success: true, data: assignment });
    } catch (error) {
        console.error("Create Assignment Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Update assignment
// @route   PUT /api/v1/lms/assignments/:id
// @access  Private (Instructor/Admin)
exports.updateAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }

        await assignment.update(req.body);

        res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        console.error("Update Assignment Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete assignment
// @route   DELETE /api/v1/lms/assignments/:id
// @access  Private (Instructor/Admin)
exports.deleteAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }

        await assignment.destroy();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        console.error("Delete Assignment Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};
