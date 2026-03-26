const express = require('express');
const router = express.Router();
const QuizCategory = require('./QuizCategory');
const { protect, authorize } = require('../../shared/middleware/protect');

// @route   GET /api/quiz-categories
// @desc    Get all quiz categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const categories = await QuizCategory.findAll({ order: [['name', 'ASC']] });
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/quiz-categories
// @desc    Add quiz category
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await QuizCategory.create(req.body);
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/quiz-categories/:id
// @desc    Update quiz category
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await QuizCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

        const updated = await category.update(req.body);
        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/quiz-categories/:id
// @desc    Delete quiz category
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await QuizCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

        await category.destroy();
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
