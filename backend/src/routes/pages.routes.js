const express = require('express');
const router = express.Router();
const Page = require('../modules/content/Page');

// Get all pages
router.get('/', async (req, res) => {
    try {
        const pages = await Page.findAll({
            order: [['updatedAt', 'DESC']]
        });
        res.json(pages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single page by slug
router.get('/:slug', async (req, res) => {
    try {
        const page = await Page.findOne({
            where: { slug: req.params.slug }
        });

        if (!page) {
            return res.status(404).json({ error: 'Page not found' });
        }

        res.json(page);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new page
router.post('/', async (req, res) => {
    try {
        const page = await Page.create(req.body);
        res.status(201).json(page);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update page
router.put('/:slug', async (req, res) => {
    try {
        const page = await Page.findOne({
            where: { slug: req.params.slug }
        });

        if (!page) {
            return res.status(404).json({ error: 'Page not found' });
        }

        await page.update(req.body);
        res.json(page);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete page
router.delete('/:slug', async (req, res) => {
    try {
        const page = await Page.findOne({
            where: { slug: req.params.slug }
        });

        if (!page) {
            return res.status(404).json({ error: 'Page not found' });
        }

        // Prevent deletion of system pages
        if (page.type === 'system') {
            return res.status(403).json({ error: 'Cannot delete system pages' });
        }

        await page.destroy();
        res.json({ message: 'Page deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
