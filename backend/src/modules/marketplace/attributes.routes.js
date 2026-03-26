const express = require('express');
const router = express.Router();
const {
    getAttributes,
    getAttribute,
    createAttribute,
    updateAttribute,
    deleteAttribute
} = require('./attribute.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

router.route('/')
    .get(getAttributes)
    .post(protect, authorize('admin'), createAttribute);

router.route('/:id')
    .get(getAttribute)
    .put(protect, authorize('admin'), updateAttribute)
    .delete(protect, authorize('admin'), deleteAttribute);

module.exports = router;
