const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, courseValidations } = require('../middleware/validation');
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoursesByInstructor,
  getCoursesByCategory,
  getFeaturedCourses,
  getEnrolledCourses,
  getCourseProgress,
  checkEnrollment
} = require('../controllers/courseController');

// Include other resource routers
const curriculumRouter = require('./courseCurriculum.routes');
const lessonRouter = require('./courseLesson.routes');
const progressRouter = require('./courseProgress.routes');

// Re-route into other resource routers
router.use('/:courseId/curriculum', curriculumRouter);
router.use('/:courseId/lessons', lessonRouter);
router.use('/:courseId/progress', progressRouter);

// Public routes
router.route('/')
  .get(getCourses)
  .post(protect, authorize('admin', 'instructor'), validate(courseValidations.create), createCourse);

router.route('/featured').get(getFeaturedCourses);
router.route('/instructor/:id').get(getCoursesByInstructor);
router.route('/category/:slug').get(getCoursesByCategory);

// Private routes for enrolled users
router.route('/enrolled').get(protect, getEnrolledCourses);
router.route('/:id/progress').get(protect, getCourseProgress);
router.route('/:id/is-enrolled').get(protect, checkEnrollment);

// Private routes for instructors and admins
router.route('/:id')
  .get(getCourse)
  .put(protect, authorize('admin', 'instructor'), validate(courseValidations.update), updateCourse)
  .delete(protect, authorize('admin', 'instructor'), deleteCourse);

module.exports = router;