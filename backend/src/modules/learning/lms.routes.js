const express = require('express');
const router = express.Router();
const {
    getAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    getCourseProgress,
    getCourseEnrollments,
    updateProgressByCourse
} = require('./lms.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

// Assignments
router.get('/assignments', protect, authorize('admin', 'instructor'), getAssignments);
router.get('/assignments/:id', protect, authorize('admin', 'instructor'), getAssignmentById);
router.post('/assignments', protect, authorize('admin', 'instructor'), createAssignment);
router.put('/assignments/:id', protect, authorize('admin', 'instructor'), updateAssignment);
router.delete('/assignments/:id', protect, authorize('admin', 'instructor'), deleteAssignment);

// Progress tracking
router.get('/progress', protect, authorize('admin', 'instructor'), getCourseProgress);
router.get('/enrollments', protect, authorize('admin', 'instructor'), getCourseEnrollments);
router.post('/progress/update', protect, updateProgressByCourse);

module.exports = router;
