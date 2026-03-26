const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getCourses,
  getExams,
  getQuizzes,
  getProducts,
  getGaushalas,
  getMusic,
  getPodcasts,
  getMeditation,
  getNews,
  getKnowledgebase,
  getStats,
  getAstrologyStats,
  globalSearch,
  getSentinelAlerts,
  runSentinelChecks,
  logFrontendError
} = require('./admin.controller');

// Analytics controller
const { getAdminAnalytics, getModuleAnalytics } = require('./analytics.controller');

// AI Dashboard Summary
const { getAISummary, getAINotifications, getAISettings, updateAISettings } = require('./ai.controller');
console.log('Admin Routes: getAISummary loaded:', typeof getAISummary);

const { protect, authorize } = require('../../shared/middleware/protect');

// Public Helper Routes (for Frontend Diagnostics/Logging)
router.post('/sentinel/log', logFrontendError);
router.use('/', require('./routes/plugins.routes')); // Plugin list is used by Sidebar/Main during bootstrap

// All admin routes require authentication and admin authorization
router.use(protect);

router.use(authorize('admin'));

// AI Dashboard Summary - PROTECTED (moved after middleware)
router.get('/ai-summary', getAISummary);
router.get('/ai/notifications', getAINotifications);
router.get('/ai/settings', getAISettings);
router.put('/ai/settings', updateAISettings);

// Analytics routes - PROTECTED
router.get('/analytics', getAdminAnalytics);
router.get('/analytics/:module', getModuleAnalytics);

// User management routes
router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

// Content management routes
router.get('/courses', getCourses);
router.get('/exams', getExams);
router.get('/quizzes', getQuizzes);
router.get('/products', getProducts);
router.get('/gaushalas', getGaushalas);
router.get('/music', getMusic);
router.get('/podcasts', getPodcasts);
router.get('/meditation', getMeditation);
router.get('/news', getNews);
router.get('/knowledgebase', getKnowledgebase);

// Sentinel Routes
router.get('/sentinel/alerts', getSentinelAlerts);
router.post('/sentinel/run', runSentinelChecks);

// Include the new admin routes for communication, finance, and notifications
router.use('/communication/feedback', require('../communication/feedback.routes'));
router.use('/communication/messages', require('../communication/message.routes'));
router.use('/finance', require('../finance/admin.routes'));
router.use('/notifications', require('../notifications/admin.routes'));
router.use('/astrology', require('../entertainment/astrology.admin.routes'));
router.use('/shipping', require('../marketplace/shipping.admin.routes'));

module.exports = router;