const express = require('express');
const router = express.Router();

// Import existing learning module routes
const coursesRouter = require('../../../modules/learning/courses.routes');
const courseCategoriesRouter = require('../../../modules/learning/courseCategories.routes');

// Stub routes for lessons (not yet implemented in backend)
// These endpoints can be added when lesson management is built
router.get('/lessons', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Lesson management is under development',
        endpoints: ['/lessons/:courseId', '/lessons/:id']
    });
});

router.get('/lessons/:courseId', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Lesson management is under development'
    });
});

// Stub routes for enrollments (not yet implemented in backend)
router.get('/enrollments', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Enrollment management is under development',
        endpoints: ['/enrollments/my-courses', '/enrollments/:id']
    });
});

router.get('/enrollments/my-courses', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Enrollment management is under development'
    });
});

// Mount existing routes
router.use('/courses', coursesRouter);
router.use('/categories', courseCategoriesRouter);
router.use('/assignments', require('../../../modules/learning/assignments.routes'));
router.use('/assignment-submissions', require('../../../modules/learning/submissions.routes'));
router.use('/progress', require('../../../modules/learning/progress.routes'));

module.exports = router;
