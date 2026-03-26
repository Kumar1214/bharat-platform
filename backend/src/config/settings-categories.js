// Comprehensive Settings Categories for Admin Dashboard
// This defines all settings sub-menu pages and their database requirements

const settingsCategories = {
    // 1. General Settings
    general: {
        siteName: 'Bharat World',
        siteTagline: 'Ancient Wisdom, Modern Learning',
        siteDescription: 'Platform for Vedic knowledge',
        logo: '/assets/logo.png',
        favicon: '/assets/favicon.ico',
        timezone: 'Asia/Kolkata',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '12h',
        language: 'en',
        currency: 'INR',
        currencySymbol: '₹',
        maintenanceMode: false,
        maintenanceMessage: 'We are currently under maintenance'
    },

    // 2. Website Settings
    website: {
        headerLayout: 'default',
        footerLayout: 'default',
        primaryColor: '#FF6B35',
        secondaryColor: '#004E89',
        fontFamily: 'Inter',
        enableDarkMode: true,
        enableRTL: false,
        customCSS: '',
        customJS: '',
        googleAnalyticsId: '',
        facebookPixelId: '',
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        ogImage: ''
    },

    // 3. Mobile App Settings
    mobileApp: {
        appName: 'Bharat',
        appVersion: '1.0.0',
        iosAppId: '',
        androidPackageName: 'com.bharat.app',
        appStoreUrl: '',
        playStoreUrl: '',
        forceUpdate: false,
        minSupportedVersion: '1.0.0',
        splashScreenDuration: 3000,
        enablePushNotifications: true,
        enableBiometric: true,
        enableOfflineMode: true,
        apiBaseUrl: 'https://api.bharatworld.org',
        cdnUrl: 'https://cdn.bharatworld.org',
        deepLinkingScheme: 'bharat://'
    },

    // 4. E-commerce Settings
    ecommerce: {
        enableCart: true,
        enableWishlist: true,
        enableReviews: true,
        enableCoupons: true,
        taxRate: 18,
        shippingCharges: 50,
        freeShippingThreshold: 500,
        enableCOD: true,
        enableOnlinePayment: true,
        paymentGateways: ['razorpay', 'stripe', 'paytm'],
        razorpayKey: '',
        razorpaySecret: '',
        stripeKey: '',
        stripeSecret: '',
        returnPolicy: '7 days',
        refundPolicy: 'Full refund within 7 days',
        lowStockThreshold: 10
    },

    // 5. LMS Settings
    lms: {
        enableCourses: true,
        enableCertificates: true,
        enableDiscussions: true,
        enableAssignments: true,
        enableQuizzes: true,
        certificateTemplate: 'default',
        passingPercentage: 70,
        maxAttempts: 3,
        enableVideoDownload: false,
        enableCoursePreview: true,
        courseDripContent: false,
        enableStudentProgress: true,
        enableInstructorDashboard: true
    },

    // 6. Exam Engine Settings
    examEngine: {
        enableExams: true,
        enablePrizes: true,
        enableLeaderboard: true,
        enableStudyMaterials: true,
        examDuration: 60, // minutes
        negativeMarking: false,
        negativeMarkingValue: 0.25,
        showCorrectAnswers: true,
        showAnswersAfter: 'submission', // 'submission' | 'exam_end' | 'never'
        allowReview: true,
        enableProctoring: false,
        randomizeQuestions: true,
        randomizeOptions: true
    },

    // 7. Astrology Settings
    astrology: {
        enableAstrology: true,
        enableConsultations: true,
        enableKundali: true,
        consultationDuration: 30, // minutes
        consultationPrice: 500,
        enableOnlineConsultation: true,
        enableOfflineConsultation: true,
        timeSlotInterval: 30, // minutes
        advanceBookingDays: 30,
        cancellationPolicy: '24 hours before',
        refundPolicy: 'Full refund if cancelled 24 hours before'
    },

    // 8. Gaushala Settings
    gaushala: {
        enableGaushala: true,
        enableDonations: true,
        enableAdoption: true,
        enableCertificates: true,
        minDonationAmount: 100,
        adoptionFee: 5000,
        monthlyMaintenanceFee: 1000,
        tax80GEnabled: true,
        donationReceipt: true,
        enableRecurringDonations: true
    },

    // 9. Entertainment Settings
    entertainment: {
        enableMusic: true,
        enablePodcasts: true,
        enableMeditation: true,
        enableDownloads: false,
        enableOfflineMode: true,
        audioQuality: 'high', // 'low' | 'medium' | 'high'
        enablePlaylists: true,
        enableLikes: true,
        enableComments: true,
        enableSharing: true
    },

    // 10. Chat Settings
    chat: {
        enableChat: true,
        enableGroupChat: true,
        enableFileSharing: true,
        enableVoiceMessages: true,
        enableVideoCall: false,
        maxFileSize: 10, // MB
        allowedFileTypes: ['image', 'pdf', 'doc'],
        messageRetentionDays: 90,
        enableTypingIndicator: true,
        enableReadReceipts: true,
        enableOnlineStatus: true
    },

    // 11. Notification Settings
    notifications: {
        enableEmailNotifications: true,
        enablePushNotifications: true,
        enableSMSNotifications: false,
        emailProvider: 'smtp', // 'smtp' | 'sendgrid' | 'ses'
        smtpHost: '',
        smtpPort: 587,
        smtpUser: '',
        smtpPassword: '',
        sendgridApiKey: '',
        smsProvider: 'twilio',
        twilioAccountSid: '',
        twilioAuthToken: '',
        twilioPhoneNumber: ''
    },

    // 12. SEO Settings
    seo: {
        enableSEO: true,
        enableSitemap: true,
        enableRobotsTxt: true,
        sitemapFrequency: 'daily',
        googleSearchConsole: '',
        bingWebmasterTools: '',
        enableSchemaMarkup: true,
        enableOpenGraph: true,
        enableTwitterCards: true,
        canonicalUrl: 'https://bharatworld.org'
    },

    // 13. Security Settings
    security: {
        enableTwoFactor: false,
        sessionTimeout: 3600, // seconds
        maxLoginAttempts: 5,
        lockoutDuration: 900, // seconds
        passwordMinLength: 8,
        passwordRequireUppercase: true,
        passwordRequireNumbers: true,
        passwordRequireSpecialChars: true,
        enableCaptcha: true,
        captchaProvider: 'recaptcha',
        recaptchaSiteKey: '',
        recaptchaSecretKey: ''
    },

    // 14. API Settings
    api: {
        enableAPI: true,
        apiVersion: 'v1',
        rateLimit: 1000, // requests per 15 minutes
        enableCORS: true,
        allowedOrigins: ['*'],
        enableAPIKeys: true,
        enableWebhooks: true,
        webhookSecret: '',
        apiDocumentation: 'https://api.bharatworld.org/docs'
    },

    // 15. Affiliate Settings
    affiliate: {
        enableAffiliate: true,
        commissionRate: 10, // percentage
        commissionType: 'percentage', // 'percentage' | 'fixed'
        minimumPayout: 1000,
        payoutFrequency: 'monthly', // 'weekly' | 'monthly'
        cookieDuration: 30, // days
        enableMultiTier: false,
        tier2Commission: 5
    },

    // 16. Social Media Settings
    socialMedia: {
        facebookUrl: '',
        twitterUrl: '',
        instagramUrl: '',
        linkedinUrl: '',
        youtubeUrl: '',
        enableSocialLogin: true,
        facebookAppId: '',
        facebookAppSecret: '',
        googleClientId: '',
        googleClientSecret: '',
        enableSocialSharing: true
    },

    // 17. Backup Settings
    backup: {
        enableAutoBackup: true,
        backupFrequency: 'daily', // 'hourly' | 'daily' | 'weekly'
        backupRetentionDays: 30,
        backupLocation: 's3', // 'local' | 's3' | 'gcs'
        s3Bucket: '',
        s3Region: '',
        s3AccessKey: '',
        s3SecretKey: '',
        enableDatabaseBackup: true,
        enableFileBackup: true
    },

    // 18. Performance Settings
    performance: {
        enableCaching: true,
        cacheProvider: 'redis', // 'redis' | 'memcached'
        cacheTTL: 3600,
        enableCDN: true,
        cdnProvider: 'cloudflare',
        enableImageOptimization: true,
        imageQuality: 80,
        enableLazyLoading: true,
        enableMinification: true,
        enableGzip: true
    },

    // 19. AI Settings
    ai: {
        enableAI: true,
        provider: 'openai', // 'openai' | 'anthropic' | 'google'
        openaiKey: '',
        anthropicKey: '',
        googleAiKey: '',
        enableChatbot: true,
        enableContentGeneration: true,
        enableRecommendations: true,
        modelName: 'gpt-4'
    },

    // 20. Ads & Banner Settings
    ads: {
        enableBanners: true,
        enableSidebarAds: true,
        enablePopupAds: false,
        adSenseId: '',
        adRefreshInterval: 60, // seconds
        adClickTracking: true
    },

    // 21. PWA Settings
    pwa: {
        enablePWA: true,
        shortName: 'Bharat',
        themeColor: '#FF6B35',
        backgroundColor: '#FFFFFF',
        displayMode: 'standalone',
        orientation: 'any',
        enableOfflineCaching: true,
        serviceWorkerVersion: '1.0.0'
    },

    // 22. Shipping Settings
    shipping: {
        enableGlobalShipping: true,
        defaultMethod: 'Standard',
        carriers: ['FedEx', 'BlueDart', 'Delhivery'],
        handlingFee: 0,
        enableInternationalShipping: false,
        trackingEnabled: true
    }
};

module.exports = settingsCategories;
