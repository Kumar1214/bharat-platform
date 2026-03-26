const express = require('express');
const router = express.Router();

// In-memory store for Mobile App settings
// These settings will be fetched by the React Native app
let mobileAppSettings = {
    // App Info
    appName: 'Bharat World',
    appNameHindi: 'गौग्यान वर्ल्ड',
    shortName: 'Bharat',
    description: 'Ancient Wisdom for Modern Living. Learn about Cow Science, Ayurveda, Vedic knowledge, and more.',

    // Branding Colors
    primaryColor: '#1F5B6B',
    primaryDarkColor: '#164551',
    primaryLightColor: '#2A7A8F',
    secondaryColor: '#E8DCC4',
    secondaryDarkColor: '#D4C5A8',
    accentColor: '#FFB347',
    backgroundColor: '#ffffff',
    surfaceColor: '#f8f9fa',
    errorColor: '#dc3545',
    successColor: '#28a745',
    warningColor: '#ffc107',
    infoColor: '#17a2b8',

    // Text Colors
    textPrimaryColor: '#1F5B6B',
    textSecondaryColor: '#6c757d',
    textLightColor: '#ffffff',

    // API Settings
    apiBaseUrl: 'https://bharatworld.org/api',
    apiTimeout: 30000,

    // App Configuration
    appVersion: '1.0.0',
    buildNumber: 1,
    packageName: 'org.bharatworld.app',

    // Website URLs
    websiteUrl: 'https://bharatworld.org',
    supportEmail: 'support@bharatworld.org',
    privacyPolicyUrl: 'https://bharatworld.org/privacy',
    termsUrl: 'https://bharatworld.org/terms',
    refundPolicyUrl: 'https://bharatworld.org/refund',

    // Feature Flags
    features: {
        // Core Features
        enableCourses: true,
        enableExams: true,
        enableEcommerce: true,
        enableAstrology: true,
        enableGaushala: true,
        enableEntertainment: true,
        enableCommunity: true,
        enableNews: true,
        enableKnowledgebase: true,

        // Payment Features
        enableRazorpay: true,
        enablePaytm: false,
        enableUPI: true,
        enableCOD: true,

        // Advanced Features
        enablePushNotifications: false,
        enableOfflineMode: false,
        enableDarkMode: false,
        enableBiometricLogin: false,
        enableChat: false,
    },

    // Social Links
    socialLinks: {
        facebook: 'https://facebook.com/bharatworld',
        instagram: 'https://instagram.com/bharatworld',
        twitter: 'https://twitter.com/bharatworld',
        youtube: 'https://youtube.com/@bharatworld',
        whatsapp: 'https://wa.me/919999999999',
    },

    // Customer Support
    customerSupport: {
        phone: '+91-99999-99999',
        email: 'support@bharatworld.org',
        workingHours: 'Mon-Sat: 9 AM - 6 PM',
        address: 'Bharat World, New Delhi, India',
    },

    // Maintenance Mode
    maintenanceMode: false,
    maintenanceMessage: 'We are currently performing scheduled maintenance. Please try again later.',

    // Active status
    active: true
};

// GET /api/mobile-app - Get all mobile app settings
router.get('/', (req, res) => {
    try {
        res.json({
            success: true,
            data: mobileAppSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch mobile app settings',
            error: error.message
        });
    }
});

// GET /api/mobile-app/config - Get configuration for app initialization
router.get('/config', (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                appName: mobileAppSettings.appName,
                primaryColor: mobileAppSettings.primaryColor,
                accentColor: mobileAppSettings.accentColor,
                apiBaseUrl: mobileAppSettings.apiBaseUrl,
                features: mobileAppSettings.features,
                maintenanceMode: mobileAppSettings.maintenanceMode,
                maintenanceMessage: mobileAppSettings.maintenanceMessage,
                socialLinks: mobileAppSettings.socialLinks,
                customerSupport: mobileAppSettings.customerSupport,
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch mobile app config',
            error: error.message
        });
    }
});

// GET /api/mobile-app/theme - Get theme colors for styling
router.get('/theme', (req, res) => {
    try {
        res.json({
            success: true,
            data: {
                primaryColor: mobileAppSettings.primaryColor,
                primaryDarkColor: mobileAppSettings.primaryDarkColor,
                primaryLightColor: mobileAppSettings.primaryLightColor,
                secondaryColor: mobileAppSettings.secondaryColor,
                secondaryDarkColor: mobileAppSettings.secondaryDarkColor,
                accentColor: mobileAppSettings.accentColor,
                backgroundColor: mobileAppSettings.backgroundColor,
                surfaceColor: mobileAppSettings.surfaceColor,
                errorColor: mobileAppSettings.errorColor,
                successColor: mobileAppSettings.successColor,
                warningColor: mobileAppSettings.warningColor,
                infoColor: mobileAppSettings.infoColor,
                textPrimaryColor: mobileAppSettings.textPrimaryColor,
                textSecondaryColor: mobileAppSettings.textSecondaryColor,
                textLightColor: mobileAppSettings.textLightColor,
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch theme',
            error: error.message
        });
    }
});

// GET /api/mobile-app/features - Get feature flags
router.get('/features', (req, res) => {
    try {
        res.json({
            success: true,
            data: mobileAppSettings.features
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch features',
            error: error.message
        });
    }
});

// PUT /api/mobile-app - Update mobile app settings
router.put('/', (req, res) => {
    try {
        const newSettings = req.body;

        // Validate and merge settings
        mobileAppSettings = {
            ...mobileAppSettings,
            ...newSettings,
            // Ensure nested objects maintain structure
            features: {
                ...mobileAppSettings.features,
                ...(newSettings.features || {})
            },
            socialLinks: {
                ...mobileAppSettings.socialLinks,
                ...(newSettings.socialLinks || {})
            },
            customerSupport: {
                ...mobileAppSettings.customerSupport,
                ...(newSettings.customerSupport || {})
            }
        };

        res.json({
            success: true,
            message: 'Mobile app settings updated successfully',
            data: mobileAppSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update mobile app settings',
            error: error.message
        });
    }
});

// POST /api/mobile-app/reset - Reset to default settings
router.post('/reset', (req, res) => {
    try {
        mobileAppSettings = {
            appName: 'Bharat World',
            appNameHindi: 'गौग्यान वर्ल्ड',
            shortName: 'Bharat',
            description: 'Ancient Wisdom for Modern Living. Learn about Cow Science, Ayurveda, Vedic knowledge, and more.',
            primaryColor: '#1F5B6B',
            primaryDarkColor: '#164551',
            primaryLightColor: '#2A7A8F',
            secondaryColor: '#E8DCC4',
            secondaryDarkColor: '#D4C5A8',
            accentColor: '#FFB347',
            backgroundColor: '#ffffff',
            surfaceColor: '#f8f9fa',
            errorColor: '#dc3545',
            successColor: '#28a745',
            warningColor: '#ffc107',
            infoColor: '#17a2b8',
            textPrimaryColor: '#1F5B6B',
            textSecondaryColor: '#6c757d',
            textLightColor: '#ffffff',
            apiBaseUrl: 'https://bharatworld.org/api',
            apiTimeout: 30000,
            appVersion: '1.0.0',
            buildNumber: 1,
            packageName: 'org.bharatworld.app',
            websiteUrl: 'https://bharatworld.org',
            supportEmail: 'support@bharatworld.org',
            privacyPolicyUrl: 'https://bharatworld.org/privacy',
            termsUrl: 'https://bharatworld.org/terms',
            refundPolicyUrl: 'https://bharatworld.org/refund',
            features: {
                enableCourses: true,
                enableExams: true,
                enableEcommerce: true,
                enableAstrology: true,
                enableGaushala: true,
                enableEntertainment: true,
                enableCommunity: true,
                enableNews: true,
                enableKnowledgebase: true,
                enableRazorpay: true,
                enablePaytm: false,
                enableUPI: true,
                enableCOD: true,
                enablePushNotifications: false,
                enableOfflineMode: false,
                enableDarkMode: false,
                enableBiometricLogin: false,
                enableChat: false,
            },
            socialLinks: {
                facebook: 'https://facebook.com/bharatworld',
                instagram: 'https://instagram.com/bharatworld',
                twitter: 'https://twitter.com/bharatworld',
                youtube: 'https://youtube.com/@bharatworld',
                whatsapp: 'https://wa.me/919999999999',
            },
            customerSupport: {
                phone: '+91-99999-99999',
                email: 'support@bharatworld.org',
                workingHours: 'Mon-Sat: 9 AM - 6 PM',
                address: 'Bharat World, New Delhi, India',
            },
            maintenanceMode: false,
            maintenanceMessage: 'We are currently performing scheduled maintenance. Please try again later.',
            active: true
        };

        res.json({
            success: true,
            message: 'Mobile app settings reset to defaults',
            data: mobileAppSettings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to reset mobile app settings',
            error: error.message
        });
    }
});

module.exports = router;
