const express = require('express');
const router = express.Router();
const Category = require('../../models/Category');
const { protect, authorize } = require('../../shared/middleware/protect');
const { Op } = require('sequelize');

// @route   GET /api/v1/marketplace/subcategories
// @desc    Get all subcategories (categories with a parentId)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { categoryId } = req.query;
        const query = {
            parentId: { [Op.ne]: null }
        };

        if (categoryId) {
            query.parentId = categoryId;
        }

        const subcategories = await Category.findAll({
            where: query,
            include: [{ model: Category, as: 'parent', attributes: ['id', 'name'] }]
        });
        res.json({ success: true, data: subcategories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/v1/marketplace/subcategories
// @desc    Create subcategory
// @access  Private (Admin)
router.post('/', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const subcategory = await Category.create({
            ...req.body,
            level: 1 // Explicitly set level for subcategories
        });
        res.status(201).json({ success: true, data: subcategory });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/v1/marketplace/subcategories/:id
// @desc    Update subcategory
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const subcategory = await Category.findByPk(req.params.id);
        if (!subcategory) return res.status(404).json({ message: 'Subcategory not found' });

        await subcategory.update(req.body);
        res.json({ success: true, data: subcategory });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/v1/marketplace/subcategories/:id
// @desc    Delete subcategory
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const subcategory = await Category.findByPk(req.params.id);
        if (!subcategory) return res.status(404).json({ message: 'Subcategory not found' });

        await subcategory.destroy();
        res.json({ success: true, message: 'Subcategory deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
