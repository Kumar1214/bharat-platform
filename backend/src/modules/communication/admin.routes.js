const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const feedbackController = require('./feedback.controller');
const messageController = require('./message.controller');

// Feedback routes
router.get('/admin/feedback', protect, authorize('admin'), feedbackController.getAllFeedback);
router.get('/admin/feedback/:id', protect, authorize('admin'), feedbackController.getFeedbackById);
router.put('/admin/feedback/:id', protect, authorize('admin'), feedbackController.updateFeedback);
router.delete('/admin/feedback/:id', protect, authorize('admin'), feedbackController.deleteFeedback);
router.put('/admin/feedback/:id/respond', protect, authorize('admin'), feedbackController.respondToFeedback);

// Message routes
router.get('/admin/messages', protect, authorize('admin'), messageController.getAllMessages);
router.get('/admin/messages/:id', protect, authorize('admin'), messageController.getMessageById);
router.put('/admin/messages/:id', protect, authorize('admin'), messageController.updateMessage);
router.delete('/admin/messages/:id', protect, authorize('admin'), messageController.deleteMessage);
router.post('/admin/messages/:id/respond', protect, authorize('admin'), messageController.respondToMessage);

module.exports = router;