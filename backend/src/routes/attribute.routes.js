const express = require('express');
const router = express.Router();
const Attribute = require('../modules/marketplace/Attribute');
const { protect, authorize } = require('../shared/middleware/protect');

// @desc    Get all attributes
// @route   GET /api/attributes
// @access  Public
router.get('/', async (req, res) => {
    try {
        const where = { isActive: true };
        
        // Admin can see all including inactive
        if (req.user && ['admin', 'vendor'].includes(req.user.role)) {
            delete where.isActive;
        }
        
        const attributes = await Attribute.findAll({
            where,
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json({ success: true, count: attributes.length, data: attributes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get single attribute
// @route   GET /api/attributes/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }
        res.status(200).json({ success: true, data: attribute });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Create new attribute
// @route   POST /api/attributes
// @access  Private (Admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const attribute = await Attribute.create(req.body);
        res.status(201).json({ success: true, data: attribute });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @desc    Update attribute
// @route   PUT /api/attributes/:id
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        let attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }

        attribute = await attribute.update(req.body);
        res.status(200).json({ success: true, data: attribute });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @desc    Delete attribute (soft delete - sets isActive to false)
// @route   DELETE /api/attributes/:id
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }

        await attribute.update({ isActive: false });
        res.status(200).json({ success: true, message: 'Attribute deactivated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Permanently delete attribute
// @route   DELETE /api/attributes/:id/permanent
// @access  Private (Admin)
router.delete('/:id/permanent', protect, authorize('admin'), async (req, res) => {
    try {
        const attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }

        await attribute.destroy();
        res.status(200).json({ success: true, message: 'Attribute permanently deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
