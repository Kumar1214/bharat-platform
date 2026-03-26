const express = require('express');
const router = express.Router();

// In-memory store for PWA settings (in production, use database)
// These settings will be merged with build-time config
let pwaSettings = {
    // App Info
    appName: 'Bharat - Ancient Wisdom',
    shortName: 'Bharat',
    description: 'Ancient Wisdom for Modern Living. Learn about Cow Science, Ayurveda, and more.',
    themeColor: '#FFB347',
    backgroundColor: '#ffffff',
    
    // Display Settings
    display: 'standalone',
    orientation: 'portrait',
    scope: '/',
    startUrl: '/',
    
    // Icons (URLs to existing assets)
    icons: {
        48: '/bharat-logo.png',
        72: '/bharat-logo.png',
        96: '/bharat-logo.png',
        128: '/bharat-logo.png',
        144: '/bharat-logo.png',
        152: '/bharat-logo.png',
        192: '/bharat-logo.png',
        384: '/bharat-logo.png',
        512: '/bharat-logo.png'
    },
    
    // iOS Settings
    ios: {
        enabled: true,
        statusBarStyle: 'black-translucent',
        appTitle: 'Bharat'
    },
    
    // Offline/Caching Settings
    caching: {
        enabled: true,
        apiCacheAge: 300, // seconds
        fontCacheAge: 31536000, // 1 year
        cdnCacheAge: 31536000, // 1 year
        offlineFallback: true
    },
    
    // Install Prompt
    installPrompt: {
        enabled: true,
        autoShowDelay: 2000, // ms
        showOnce: true
    },
    
    // Feature Flags
    features: {
        pushNotifications: false,
        backgroundSync: false,
        paymentRequest: false
    },
    
    // Active status
    active: true
};

// GET /api/pwa - Get all PWA settings
router.get('/', (req, res) => {
    try {
        res.json({
            success: true,
            data: pwaSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch PWA settings',
            error: error.message
        });
    }
});

// GET /api/pwa/manifest - Get manifest-compatible settings
router.get('/manifest', (req, res) => {
    try {
        const manifest = {
            name: pwaSettings.appName,
            short_name: pwaSettings.shortName,
            description: pwaSettings.description,
            start_url: pwaSettings.startUrl,
            scope: pwaSettings.scope,
            display: pwaSettings.display,
            orientation: pwaSettings.orientation,
            background_color: pwaSettings.backgroundColor,
            theme_color: pwaSettings.themeColor,
            categories: ['education', 'lifestyle', 'shopping'],
            icons: Object.entries(pwaSettings.icons).map(([size, src]) => ({
                src,
                sizes: `${size}x${size}`,
                type: 'image/png',
                purpose: size >= 192 ? 'any maskable' : 'any'
            }))
        };
        
        res.json(manifest);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate manifest',
            error: error.message
        });
    }
});

// GET /api/pwa/config - Get runtime configuration for service worker
router.get('/config', (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                caching: pwaSettings.caching,
                installPrompt: pwaSettings.installPrompt,
                features: pwaSettings.features,
                apiEndpoint: '/api'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch PWA config',
            error: error.message
        });
    }
});

// PUT /api/pwa - Update PWA settings
router.put('/', (req, res) => {
    try {
        const newSettings = req.body;
        
        // Validate and merge settings
        pwaSettings = {
            ...pwaSettings,
            ...newSettings,
            // Ensure icons maintain structure
            icons: {
                ...pwaSettings.icons,
                ...(newSettings.icons || {})
            },
            ios: {
                ...pwaSettings.ios,
                ...(newSettings.ios || {})
            },
            caching: {
                ...pwaSettings.caching,
                ...(newSettings.caching || {})
            },
            installPrompt: {
                ...pwaSettings.installPrompt,
                ...(newSettings.installPrompt || {})
            },
            features: {
                ...pwaSettings.features,
                ...(newSettings.features || {})
            }
        };
        
        res.json({
            success: true,
            message: 'PWA settings updated successfully',
            data: pwaSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update PWA settings',
            error: error.message
        });
    }
});

// POST /api/pwa/reset - Reset to default settings
router.post('/reset', (req, res) => {
    try {
        pwaSettings = {
            appName: 'Bharat - Ancient Wisdom',
            shortName: 'Bharat',
            description: 'Ancient Wisdom for Modern Living. Learn about Cow Science, Ayurveda, and more.',
            themeColor: '#FFB347',
            backgroundColor: '#ffffff',
            display: 'standalone',
            orientation: 'portrait',
            scope: '/',
            startUrl: '/',
            icons: {
                48: '/bharat-logo.png',
                72: '/bharat-logo.png',
                96: '/bharat-logo.png',
                128: '/bharat-logo.png',
                144: '/bharat-logo.png',
                152: '/bharat-logo.png',
                192: '/bharat-logo.png',
                384: '/bharat-logo.png',
                512: '/bharat-logo.png'
            },
            ios: {
                enabled: true,
                statusBarStyle: 'black-translucent',
                appTitle: 'Bharat'
            },
            caching: {
                enabled: true,
                apiCacheAge: 300,
                fontCacheAge: 31536000,
                cdnCacheAge: 31536000,
                offlineFallback: true
            },
            installPrompt: {
                enabled: true,
                autoShowDelay: 2000,
                showOnce: true
            },
            features: {
                pushNotifications: false,
                backgroundSync: false,
                paymentRequest: false
            },
            active: true
        };
        
        res.json({
            success: true,
            message: 'PWA settings reset to defaults',
            data: pwaSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to reset PWA settings',
            error: error.message
        });
    }
});

module.exports = router;
