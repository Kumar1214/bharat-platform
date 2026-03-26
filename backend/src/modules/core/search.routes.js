const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { optionalAuth } = require('../../shared/middleware/protect');

// Import all searchable models
const Course = require('../../models/Course');
const Exam = require('../learning/Exam');
const Quiz = require('../learning/Quiz');
const Product = require('../marketplace/Product');
const Music = require('../entertainment/Music');
const Podcast = require('../entertainment/Podcast');
const Meditation = require('../entertainment/Meditation');
const News = require('../content/News');
const Knowledgebase = require('../content/Knowledgebase');
const Gaushala = require('../marketplace/GaushalaProfile');

// @desc    Global Search across all modules
// @route   GET /api/v1/search/global
// @access  Public
router.get('/global', optionalAuth, async (req, res) => {
    try {
        const { q } = req.query;
        console.log(`[Search] Global search request: ${q}`);

        if (!q || q.trim().length < 2) {
            return res.json({
                success: true,
                results: [],
                message: 'Query too short'
            });
        }

        const searchTerm = `%${q.trim()}%`;
        const limit = 5; // Limit per category

        // Search across all modules in parallel
        const [courses, exams, quizzes, products, music, podcasts, meditations, news, articles, gaushalas] = await Promise.all([
            // Courses
            Course.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ],
                    status: 'published'
                },
                limit,
                attributes: ['id', 'title', 'description', 'thumbnail']
            }),
            // Exams
            Exam.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ],
                    status: 'published'
                },
                limit,
                attributes: ['id', 'title', 'description']
            }),
            // Quizzes
            Quiz.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ],
                    status: 'published'
                },
                limit,
                attributes: ['id', 'title', 'description']
            }),
            // Products
            Product.findAll({
                where: {
                    [Op.or]: [
                        { name: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ],
                    status: 'active'
                },
                limit,
                attributes: ['id', 'name', 'description', 'price', 'images']
            }),
            // Music
            Music.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { artist: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'title', 'artist', 'thumbnail']
            }),
            // Podcasts
            Podcast.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'title', 'description', 'thumbnail']
            }),
            // Meditations
            Meditation.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'title', 'description', 'thumbnail']
            }),
            // News
            News.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { content: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'title', 'excerpt', 'thumbnail']
            }),
            // Knowledgebase
            Knowledgebase.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { content: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'title', 'excerpt']
            }),
            // Gaushalas
            Gaushala.findAll({
                where: {
                    [Op.or]: [
                        { name: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ]
                },
                limit,
                attributes: ['id', 'name', 'description', 'location']
            })
        ]);

        // Format results
        const results = [];

        courses.forEach(item => results.push({
            type: 'Course',
            title: item.title,
            description: item.description?.substring(0, 100) + '...',
            url: `/courses/${item.id}`,
            thumbnail: item.thumbnail
        }));

        exams.forEach(item => results.push({
            type: 'Exam',
            title: item.title,
            description: item.description?.substring(0, 100) + '...',
            url: `/exams/${item.id}`
        }));

        quizzes.forEach(item => results.push({
            type: 'Quiz',
            title: item.title,
            description: item.description?.substring(0, 100) + '...',
            url: `/quizzes/${item.id}`
        }));

        products.forEach(item => results.push({
            type: 'Product',
            title: item.name,
            description: item.description?.substring(0, 100) + '...',
            url: `/product/${item.id}`,
            thumbnail: item.images?.[0]
        }));

        music.forEach(item => results.push({
            type: 'Music',
            title: item.title,
            description: `By ${item.artist}`,
            url: `/music/${item.id}`,
            thumbnail: item.thumbnail
        }));

        podcasts.forEach(item => results.push({
            type: 'Podcast',
            title: item.title,
            description: item.description?.substring(0, 100) + '...',
            url: `/podcast/${item.id}`,
            thumbnail: item.thumbnail
        }));

        meditations.forEach(item => results.push({
            type: 'Meditation',
            title: item.title,
            description: item.description?.substring(0, 100) + '...',
            url: `/meditation/${item.id}`,
            thumbnail: item.thumbnail
        }));

        news.forEach(item => results.push({
            type: 'News',
            title: item.title,
            description: item.excerpt?.substring(0, 100) + '...',
            url: `/news/${item.id}`,
            thumbnail: item.thumbnail
        }));

        articles.forEach(item => results.push({
            type: 'Article',
            title: item.title,
            description: item.excerpt?.substring(0, 100) + '...',
            url: `/knowledgebase/${item.id}`
        }));

        gaushalas.forEach(item => results.push({
            type: 'Gaushala',
            title: item.name,
            description: `${item.location} - ${item.description?.substring(0, 80)}...`,
            url: `/gaushala/${item.id}`
        }));

        res.json({
            success: true,
            query: q,
            count: results.length,
            results
        });
    } catch (error) {
        console.error('Global Search Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// @desc    Search Courses
// @route   GET /api/v1/search/courses
// @access  Public
router.get('/courses', async (req, res) => {
    try {
        const { q } = req.query;
        const searchTerm = `%${q}%`;

        const courses = await Course.findAll({
            where: {
                [Op.or]: [
                    { title: { [Op.like]: searchTerm } },
                    { description: { [Op.like]: searchTerm } }
                ],
                status: 'published'
            },
            limit: 20
        });

        res.json({ success: true, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Search Products
// @route   GET /api/v1/search/products
// @access  Public
router.get('/products', async (req, res) => {
    try {
        const { q } = req.query;
        const searchTerm = `%${q}%`;

        const products = await Product.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: searchTerm } },
                    { description: { [Op.like]: searchTerm } }
                ],
                status: 'active'
            },
            limit: 20
        });

        res.json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Search Content (Music, Podcasts, Meditation, News)
// @route   GET /api/v1/search/content
// @access  Public
router.get('/content', async (req, res) => {
    try {
        const { q, type } = req.query;
        const searchTerm = `%${q}%`;

        let results = [];

        if (!type || type === 'music') {
            const music = await Music.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { artist: { [Op.like]: searchTerm } }
                    ]
                },
                limit: 10
            });
            results = [...results, ...music.map(m => ({ ...m.toJSON(), type: 'music' }))];
        }

        if (!type || type === 'podcast') {
            const podcasts = await Podcast.findAll({
                where: {
                    [Op.or]: [
                        { title: { [Op.like]: searchTerm } },
                        { description: { [Op.like]: searchTerm } }
                    ]
                },
                limit: 10
            });
            results = [...results, ...podcasts.map(p => ({ ...p.toJSON(), type: 'podcast' }))];
        }

        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
