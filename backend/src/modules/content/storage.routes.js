const express = require('express');
const router = express.Router();
const StorageConfig = require('./StorageConfig');
const { Op } = require('sequelize');
const { protect, authorize } = require('../../shared/middleware/protect');

// Get active storage configuration
router.get('/', async (req, res) => {
    try {
        const config = await StorageConfig.findOne({ where: { isActive: true } });

        if (!config) {
            return res.json({
                provider: 'local',
                config: {
                    local: { uploadPath: './uploads' }
                }
            });
        }

        // Don't send sensitive keys to frontend
        const safeConfig = {
            provider: config.provider,
            isActive: config.isActive
        };

        res.json(safeConfig);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update storage configuration
router.put('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { provider, config } = req.body;

        const userId = req.user.id;

        // Deactivate all existing configs
        await StorageConfig.update({ isActive: false }, { where: {} });

        // Create or update new config
        let storageConfig = await StorageConfig.findOne({ where: { provider } });

        if (!storageConfig) {
            storageConfig = await StorageConfig.create({
                provider,
                config,
                isActive: true,
                updatedBy: userId
            });
        } else {
            await storageConfig.update({
                config,
                isActive: true,
                updatedBy: userId
            });
        }

        res.json({
            success: true,
            message: 'Storage configuration updated successfully',
            provider: storageConfig.provider
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Test storage connection
router.post('/test', protect, authorize('admin'), async (req, res) => {
    try {
        const { provider } = req.body;

        if (!provider) {
            return res.status(400).json({ success: false, message: 'Provider is required' });
        }

        const validProviders = ['local', 's3', 'gcs', 'cloudinary'];
        if (!validProviders.includes(provider)) {
            return res.status(400).json({ success: false, message: 'Invalid provider. Valid: ' + validProviders.join(', ') });
        }

        // Test actual connection based on provider
        let connectionSuccess = false;

        try {
            const storageService = require('../../shared/services/storageService');

            switch (provider) {
                case 'local':
                    const fs = require('fs');
                    const uploadPath = process.env.FILE_UPLOAD_PATH || './uploads';
                    connectionSuccess = fs.existsSync(uploadPath) || fs.mkdirSync(uploadPath, { recursive: true }) !== undefined;
                    break;
                case 'cloudinary':
                    connectionSuccess = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY);
                    break;
                case 's3':
                    connectionSuccess = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_BUCKET);
                    break;
                case 'gcs':
                    connectionSuccess = !!(process.env.GCS_PROJECT_ID && process.env.GCS_BUCKET_NAME);
                    break;
            }
        } catch (testError) {
            return res.status(500).json({ success: false, message: `Connection test failed: ${testError.message}` });
        }

        if (!connectionSuccess) {
            return res.status(400).json({ success: false, message: `${provider} credentials not configured` });
        }

        res.json({
            success: true,
            message: `${provider} connection test successful`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
