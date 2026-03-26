const express = require('express');
const router = express.Router();
const {
    getAssignments,
    getAssignment,
    createAssignment,
    updateAssignment,
    deleteAssignment
} = require('./assignment.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

// @route   GET /api/v1/lms/assignments
// @desc    Get all assignments
// @access  Private
router.get('/', protect, getAssignments);

// @route   GET /api/v1/lms/assignments/:id
// @desc    Get single assignment
// @access  Private
router.get('/:id', protect, getAssignment);

// @route   POST /api/v1/lms/assignments
// @desc    Create an assignment
// @access  Private (Instructor/Admin)
router.post('/', protect, authorize('instructor', 'admin'), createAssignment);

// @route   PUT /api/v1/lms/assignments/:id
// @desc    Update an assignment
// @access  Private (Instructor/Admin)
router.put('/:id', protect, authorize('instructor', 'admin'), updateAssignment);

// @route   DELETE /api/v1/lms/assignments/:id
// @desc    Delete an assignment
// @access  Private (Instructor/Admin)
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteAssignment);

module.exports = router;
