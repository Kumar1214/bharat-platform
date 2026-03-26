const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../shared/middleware/protect');
const notificationController = require('./notification.controller');

// All notification routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

// Notification routes
router.get('/', notificationController.getAllNotifications);
router.get('/:id', notificationController.getNotificationById);
router.put('/:id', notificationController.updateNotification);
router.delete('/:id', notificationController.deleteNotification);
router.post('/broadcast', notificationController.broadcastNotification);

module.exports = router;