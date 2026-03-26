const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Banner = require('./Banner');
const User = require('../identity/User');
const redisClient = require('../../shared/config/redis');
const { protect, authorize } = require('../../shared/middleware/protect');

// Cache helper functions
const CACHE_TTL = 900; // 15 minutes
const CACHE_PREFIX = 'banners:placement:';
const PLACEMENTS_SET_KEY = 'banner_placements_set';

const getCacheKey = (placement) => `${CACHE_PREFIX}${placement}`;

const invalidateBannerCache = async (placement) => {
    try {
        if (placement) {
            await redisClient.del(getCacheKey(placement));
        }
    } catch (err) {
        console.error('Redis cache invalidation error:', err);
    }
};

const clearAllBannerCache = async () => {
    try {
        const placements = await redisClient.smembers(PLACEMENTS_SET_KEY);
        if (placements.length > 0) {
            const keys = placements.map(p => getCacheKey(p));
            await redisClient.del(...keys);
            await redisClient.del(PLACEMENTS_SET_KEY);
        }
    } catch (err) {
        console.error('Redis clear all cache error:', err);
    }
};
// Get banners by placement
router.get('/placement/:placement', async (req, res) => {
    try {
        const { placement } = req.params;
        const cacheKey = getCacheKey(placement);

        // Try to get from cache
        try {
            const cachedData = await redisClient.get(cacheKey);
            if (cachedData) {
                const banners = JSON.parse(cachedData);
                return res.json({ success: true, data: banners });
            }
        } catch (err) {
            console.error('Redis cache read error:', err);
        }

        const now = new Date();

        const banners = await Banner.findAll({
            where: {
                placement,
                isActive: true,
                [Op.or]: [
                    { startDate: null },
                    { startDate: { [Op.lte]: now } }
                ],
                [Op.and]: [
                    {
                        [Op.or]: [
                            { endDate: null },
                            { endDate: { [Op.gte]: now } }
                        ]
                    }
                ]
            },
            order: [['order', 'ASC']],
            attributes: { exclude: ['createdBy', 'createdAt', 'updatedAt'] }
        });

        res.json({ success: true, data: banners });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all banners (admin)
router.get('/', async (req, res) => {
    try {
        const { placement, active } = req.query;

        const where = {};
        if (placement) where.placement = placement;
        if (active !== undefined) where.isActive = active === 'true';

        const banners = await Banner.findAll({
            where,
            order: [['placement', 'ASC'], ['order', 'ASC']],
            include: [{
                model: User,
                as: 'creator',
                attributes: ['name', 'email']
            }]
        });

        res.json({ success: true, data: banners });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single banner
router.get('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const banner = await Banner.findByPk(req.params.id, {
            include: [{
                model: User,
                as: 'creator',
                attributes: ['name', 'email']
            }]
        });

        if (!banner) {
            return res.status(404).json({ error: 'Banner not found' });
        }

        res.json(banner);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create banner
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const {
            title,
            description,
            imageUrl,
            linkUrl,
            buttonText,
            placement,
            order,
            isActive,
            startDate,
            endDate,
            backgroundColor,
            textColor
        } = req.body;

        const banner = await Banner.create({
            title,
            description,
            imageUrl,
            linkUrl,
            buttonText,
            placement,
            order,
            isActive,
            startDate,
            endDate,
            backgroundColor,
            textColor,
            createdBy: req.user.id
        });

        await invalidateBannerCache(placement);

        res.status(201).json({
            success: true,
            banner
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update banner
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const banner = await Banner.findByPk(req.params.id);

        if (!banner) {
            return res.status(404).json({ error: 'Banner not found' });
        }

        await banner.update(req.body);
        await invalidateBannerCache(banner.placement);

        res.json({
            success: true,
            banner
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete banner
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const banner = await Banner.findByPk(req.params.id);

        if (!banner) {
            return res.status(404).json({ error: 'Banner not found' });
        }

        const placement = banner.placement;

        await banner.destroy();

        // Invalidate cache
        await invalidateBannerCache(placement);

        res.json({
            success: true,
            message: 'Banner deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Reorder banners
router.post('/reorder', protect, authorize('admin'), async (req, res) => {
    try {
        const { banners } = req.body; // Array of { id, order }

        if (banners && banners.length > 0) {
            const updatePromises = banners.map(({ id, order }) =>
                Banner.update({ order }, { where: { id } })
            );

            await Promise.all(updatePromises);
            await clearAllBannerCache();
        }

        res.json({
            success: true,
            message: 'Banners reordered successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Track banner view
router.post('/:id/view', async (req, res) => {
    try {
        const banner = await Banner.findByPk(req.params.id);
        if (!banner) {
            return res.status(404).json({ error: 'Banner not found' });
        }

        await banner.increment('views');
        await banner.increment('impressions');

        res.json({ success: true, views: banner.views + 1 });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Track banner click
router.post('/:id/click', async (req, res) => {
    try {
        const banner = await Banner.findByPk(req.params.id);
        if (!banner) {
            return res.status(404).json({ error: 'Banner not found' });
        }

        await banner.increment('clicks');

        res.json({ success: true, clicks: banner.clicks + 1 });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
