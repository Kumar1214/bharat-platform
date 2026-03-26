const AssignmentSubmission = require('../../models/AssignmentSubmission');
const Assignment = require('../../models/Assignment');
const User = require('../../modules/identity/User');
const { Op } = require('sequelize');

/**
 * @desc    Get all assignment submissions
 * @route   GET /api/v1/lms/assignment-submissions
 * @access  Private (Instructor/Admin)
 */
exports.getSubmissions = async (req, res) => {
    try {
        const { assignmentId, userId, status, search, page = 1, limit = 10 } = req.query;
        const where = {};

        if (assignmentId) where.assignmentId = assignmentId;
        if (userId) where.userId = userId;
        if (status) where.status = status;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        // Search logic for student name or assignment title
        let include = [
            { 
                model: User, 
                as: 'user', 
                attributes: ['id', 'name', 'email', 'profilePicture'] 
            },
            { 
                model: Assignment, 
                as: 'assignment', 
                attributes: ['id', 'title', 'maxPoints'] 
            }
        ];

        const { count, rows } = await AssignmentSubmission.findAndCountAll({
            where,
            include,
            order: [['submittedAt', 'DESC']],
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
        console.error("Get Submissions Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

/**
 * @desc    Get single submission
 * @route   GET /api/v1/lms/assignment-submissions/:id
 * @access  Private
 */
exports.getSubmission = async (req, res) => {
    try {
        const submission = await AssignmentSubmission.findByPk(req.params.id, {
            include: [
                { model: User, as: 'user', attributes: ['id', 'name', 'email', 'profilePicture'] },
                { model: Assignment, as: 'assignment', attributes: ['id', 'title', 'maxPoints', 'instructions'] }
            ]
        });

        if (!submission) {
            return res.status(404).json({ success: false, message: 'Submission not found' });
        }

        res.status(200).json({ success: true, data: submission });
    } catch (error) {
        console.error("Get Submission Error:", error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

/**
 * @desc    Grade a submission
 * @route   PUT /api/v1/lms/assignment-submissions/:id/grade
 * @access  Private (Instructor/Admin)
 */
exports.gradeSubmission = async (req, res) => {
    try {
        const { grade, feedback } = req.body;
        const submission = await AssignmentSubmission.findByPk(req.params.id);

        if (!submission) {
            return res.status(404).json({ success: false, message: 'Submission not found' });
        }

        submission.grade = grade;
        submission.feedback = feedback;
        submission.status = 'graded';
        submission.graderId = req.user.id;
        submission.gradedAt = new Date();

        await submission.save();

        res.status(200).json({ success: true, data: submission });
    } catch (error) {
        console.error("Grade Submission Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

/**
 * @desc    Submit an assignment
 * @route   POST /api/v1/lms/assignment-submissions
 * @access  Private (Student)
 */
exports.submitAssignment = async (req, res) => {
    try {
        const { assignmentId, submission, files } = req.body;
        
        // Check if assignment exists
        const assignment = await Assignment.findByPk(assignmentId);
        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }

        // Check if already submitted
        const existingSubmission = await AssignmentSubmission.findOne({
            where: { assignmentId, userId: req.user.id }
        });

        if (existingSubmission) {
            return res.status(400).json({ success: false, message: 'You have already submitted this assignment' });
        }

        const isLate = assignment.dueDate && new Date() > new Date(assignment.dueDate);

        const newSubmission = await AssignmentSubmission.create({
            assignmentId,
            userId: req.user.id,
            submission,
            files,
            isLate,
            status: 'submitted'
        });

        res.status(201).json({ success: true, data: newSubmission });
    } catch (error) {
        console.error("Create Submission Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};
