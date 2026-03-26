const express = require('express');
const router = express.Router();
const ExamCategory = require('./ExamCategory');
const { protect, authorize } = require('../../shared/middleware/protect');

// @route   GET /api/exam-categories
// @desc    Get all exam categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const categories = await ExamCategory.findAll({ order: [['name', 'ASC']] });
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/exam-categories
// @desc    Add exam category
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await ExamCategory.create(req.body);
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/exam-categories/:id
// @desc    Update exam category
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await ExamCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

        const updated = await category.update(req.body);
        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/exam-categories/:id
// @desc    Delete exam category
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await ExamCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

        await category.destroy();
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
