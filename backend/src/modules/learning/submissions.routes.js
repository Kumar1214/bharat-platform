const express = require('express');
const router = express.Router();
const {
    getSubmissions,
    getSubmission,
    gradeSubmission,
    submitAssignment
} = require('./submission.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

// @route   GET /api/v1/lms/assignment-submissions
// @desc    Get all submissions
// @access  Private (Instructor/Admin)
router.get('/', protect, authorize('instructor', 'admin'), getSubmissions);

// @route   GET /api/v1/lms/assignment-submissions/:id
// @desc    Get single submission
// @access  Private
router.get('/:id', protect, getSubmission);

// @route   POST /api/v1/lms/assignment-submissions
// @desc    Submit an assignment
// @access  Private (User)
router.post('/', protect, submitAssignment);

// @route   PUT /api/v1/lms/assignment-submissions/:id/grade
// @desc    Grade a submission
// @access  Private (Instructor/Admin)
router.put('/:id/grade', protect, authorize('instructor', 'admin'), gradeSubmission);

module.exports = router;
