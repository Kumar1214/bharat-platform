// Admin Plugin Upload API Routes
const express = require('express');
const multer = require('multer');
const router = express.Router();
const { protect, authorize } = require('../../../middleware/auth');
const { uploadLimiter } = require('../../../middleware/security');

// Configure multer for file upload
const upload = multer({
    dest: '/tmp/plugin-uploads/',
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB max
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/zip' || file.originalname.endsWith('.zip')) {
            cb(null, true);
        } else {
            cb(new Error('Only .zip files are allowed'));
        }
    }
});

// All plugin routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

/**
 * GET /api/admin/plugins
 * List all plugins (active and inactive)
 */
router.get('/plugins', async (req, res) => {
    try {
        const pluginManager = req.app.get('pluginManager');
        const plugins = pluginManager.getAllPlugins();

        res.json({
            success: true,
            data: plugins
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * POST /api/admin/plugins/upload
 * Upload and install a new plugin
 */
router.post('/plugins/upload', uploadLimiter, upload.single('plugin'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const pluginManager = req.app.get('pluginManager');
        const zipBuffer = require('fs').readFileSync(req.file.path);

        // Upload and install plugin
        const manifest = await pluginManager.uploadPlugin(zipBuffer);

        // Cleanup uploaded file
        require('fs').unlinkSync(req.file.path);

        res.json({
            success: true,
            message: `Plugin ${manifest.name} v${manifest.version} installed successfully`,
            data: manifest
        });
    } catch (error) {
        // Cleanup uploaded file on error
        if (req.file && require('fs').existsSync(req.file.path)) {
            require('fs').unlinkSync(req.file.path);
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * PUT /api/admin/plugins/:slug/activate
 * Activate a plugin
 */
router.put('/plugins/:slug/activate', async (req, res) => {
    try {
        const pluginManager = req.app.get('pluginManager');
        await pluginManager.activatePlugin(req.params.slug);

        res.json({
            success: true,
            message: 'Plugin activated successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * PUT /api/admin/plugins/:slug/deactivate
 * Deactivate a plugin
 */
router.put('/plugins/:slug/deactivate', async (req, res) => {
    try {
        const pluginManager = req.app.get('pluginManager');
        await pluginManager.deactivatePlugin(req.params.slug);

        res.json({
            success: true,
            message: 'Plugin deactivated successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * GET /api/admin/plugins/:slug/health
 * Check plugin health
 */
router.get('/plugins/:slug/health', async (req, res) => {
    try {
        const pluginManager = req.app.get('pluginManager');
        const health = await pluginManager.healthCheck(req.params.slug);

        res.json({
            success: true,
            data: health
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * DELETE /api/admin/plugins/:slug
 * Uninstall a plugin (admin only, requires confirmation)
 */
router.delete('/plugins/:slug', async (req, res) => {
    try {
        const { confirm } = req.body;

        if (confirm !== 'DELETE') {
            return res.status(400).json({
                success: false,
                message: 'Confirmation required. Send { "confirm": "DELETE" } to proceed.'
            });
        }

        const pluginManager = req.app.get('pluginManager');
        const pluginPath = require('path').join(pluginManager.pluginsPath, req.params.slug);

        if (!require('fs').existsSync(pluginPath)) {
            return res.status(404).json({
                success: false,
                message: 'Plugin not found'
            });
        }

        // Deactivate first
        await pluginManager.deactivatePlugin(req.params.slug);

        // Delete plugin directory
        require('fs').rmSync(pluginPath, { recursive: true, force: true });

        res.json({
            success: true,
            message: 'Plugin uninstalled successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
