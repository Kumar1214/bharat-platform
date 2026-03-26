const express = require('express');
const router = express.Router();
const ProductCategory = require('./ProductCategory');
const { protect, authorize } = require('../../shared/middleware/protect');

// @route   GET /api/marketplace/categories
// @desc    Get all product categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const categories = await ProductCategory.findAll();
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/marketplace/categories
// @desc    Create category
// @access  Private (Admin)
router.post('/', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const category = await ProductCategory.create(req.body);
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/marketplace/categories/:id
// @desc    Update category
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const category = await ProductCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });

        await category.update(req.body);
        res.json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/marketplace/categories/:id
// @desc    Delete category
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin', 'instructor'), async (req, res) => {
    try {
        const category = await ProductCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });

        await category.destroy();
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/marketplace/categories/seed-demo-categories
// @desc    Seed demo categories if missing
// @access  Private (Admin)
router.post('/seed-demo-categories', protect, authorize('admin'), async (req, res) => {
    try {
        // Use hosted placeholder images from CDN (not external service)
        const defaultCategoryImage = `${process.env.API_URL || ''}/images/category-placeholder.png`;

        const demoCategories = [
            { name: 'Puja Essentials', slug: 'puja-essentials', description: 'Everything for your daily prayers', image: defaultCategoryImage },
            { name: 'Organic Milk', slug: 'organic-milk', description: 'Pure A2 Gir Cow Milk', image: defaultCategoryImage },
            { name: 'Gau Arka', slug: 'gau-arka', description: 'Medicinal Cow Urine Distillate', image: defaultCategoryImage },
            { name: 'Cow Dung Products', slug: 'cow-dung-products', description: 'Diyas, Incense Sticks, etc.', image: defaultCategoryImage },
            { name: 'Panchagavya', slug: 'panchagavya', description: 'Five products of the cow for healing', image: defaultCategoryImage },
            { name: 'Spiritual Books', slug: 'spiritual-books', description: 'Ancient wisdom and culture', image: defaultCategoryImage },
            { name: 'Handicrafts', slug: 'handicrafts', description: 'Traditional Indian crafts', image: defaultCategoryImage }
        ];

        const existingCount = await ProductCategory.count();
        if (existingCount > 0) {
            return res.json({ success: true, message: 'Categories already exist', count: existingCount });
        }

        const created = await ProductCategory.bulkCreate(demoCategories);
        res.status(201).json({ success: true, message: 'Categories seeded successfully', count: created.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
