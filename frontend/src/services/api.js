import api from '../utils/api';

/*
    Refactored to use the unified API instance from utils/api.js
    This ensures token refresh logic and consistent error handling across the app.
*/

export const authService = {
    login: async (credentials) => {
        const response = await api.post('/v1/auth/login', credentials);
        return response.data;
    },
    register: async (userData) => {
        const response = await api.post('/v1/auth/register', userData);
        return response.data;
    },
    logout: async () => {
        try { await api.post('/v1/auth/logout'); } catch (e) { }
        localStorage.removeItem('user');
        sessionStorage.removeItem('user');
        // Legacy cleanup just in case
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
    },
    getCurrentUser: async () => {
        const response = await api.get('/v1/auth/me');
        return response.data;
    }
};

export const contentService = {
    // Music
    getMusic: (params) => api.get('/v1/music', { params }),
    getMusicById: (id) => api.get(`/v1/music/${id}`),

    // Podcasts
    getPodcasts: (params) => api.get('/v1/podcasts', { params }),
    getPodcastById: (id) => api.get(`/v1/podcasts/${id}`),

    // Meditation
    getMeditations: (params) => api.get('/v1/meditation', { params }),
    getMeditationById: (id) => api.get(`/v1/meditation/${id}`),

    // News
    getNews: (params) => api.get('/v1/news', { params }),
    getNewsById: (id) => api.get(`/v1/news/${id}`),

    // Gaushalas
    getGaushalas: (params) => api.get('/v1/gaushalas', { params }),
    getGaushalaById: (id) => api.get(`/v1/gaushalas/${id}`),

    // Knowledgebase
    getArticles: (params) => api.get('/v1/content/knowledgebase', { params }),
    getKnowledgebaseArticlesByCategory: (category) => api.get(`/v1/content/knowledgebase/categories/${category}`),
    getArticleById: (id) => api.get(`/v1/content/knowledgebase/${id}`),

    // Knowledgebase Categories
    getKnowledgebaseCategories: () => api.get('/v1/knowledgebase-categories'),
    createKnowledgebaseCategory: (data) => api.post('/v1/knowledgebase-categories', data),
    updateKnowledgebaseCategory: (id, data) => api.put(`/v1/knowledgebase-categories/${id}`, data),
    deleteKnowledgebaseCategory: (id) => api.delete(`/v1/knowledgebase-categories/${id}`),

    // News Categories
    getNewsCategories: () => api.get('/v1/news-categories'),
    createNewsCategory: (data) => api.post('/v1/news-categories', data),
    updateNewsCategory: (id, data) => api.put(`/v1/news-categories/${id}`, data),
    deleteNewsCategory: (id) => api.delete(`/v1/news-categories/${id}`),

    // Commerce (Shop)
    getProducts: (params) => api.get('/v1/products', { params }),
    getProductById: (id) => api.get(`/v1/products/${id}`),
    createProduct: (data) => api.post('/v1/products', data),
    updateProduct: (id, data) => api.put(`/v1/products/${id}`, data),
    deleteProduct: (id) => api.delete(`/v1/products/${id}`),
    getOrders: (params) => api.get('/v1/orders', { params }),
    getOrderById: (id) => api.get(`/v1/orders/${id}`),
    createOrder: (data) => api.post('/v1/orders', data),
    verifyPayment: (data) => api.post('/v1/orders/verify', data),
    updateOrderStatus: (id, status) => api.put(`/v1/orders/${id}/status`, { status }),

    getProductCategories: () => api.get('/v1/marketplace/categories'),
    createProductCategory: (data) => api.post('/v1/marketplace/categories', data),
    updateProductCategory: (id, data) => api.put(`/v1/marketplace/categories/${id}`, data),
    deleteProductCategory: (id) => api.delete(`/v1/marketplace/categories/${id}`),

    // Brands
    getBrands: () => api.get('/v1/marketplace/brands'),
    createBrand: (data) => api.post('/v1/marketplace/brands', data),
    updateBrand: (id, data) => api.put(`/v1/marketplace/brands/${id}`, data),
    deleteBrand: (id) => api.delete(`/v1/marketplace/brands/${id}`),
    getBrandById: (id) => api.get(`/v1/marketplace/brands/${id}`),

    // Attributes
    getAttributes: () => api.get('/v1/marketplace/attributes'),
    createAttribute: (data) => api.post('/v1/marketplace/attributes', data),
    updateAttribute: (id, data) => api.put(`/v1/marketplace/attributes/${id}`, data),
    deleteAttribute: (id) => api.delete(`/v1/marketplace/attributes/${id}`),
    getAttributeById: (id) => api.get(`/v1/marketplace/attributes/${id}`),

    // Finance (Payouts, Commissions, Refunds)
    getPayouts: (params) => api.get('/v1/finance/payouts', { params }),
    updatePayoutStatus: (id, status) => api.put(`/v1/finance/payouts/${id}`, { status }),
    deletePayout: (id) => api.delete(`/v1/finance/payouts/${id}`),

    getCommissions: (params) => api.get('/v1/finance/commissions', { params }),
    updateCommission: (id, rate) => api.put(`/v1/finance/commissions/${id}`, { rate }),

    getRefunds: (params) => api.get('/v1/finance/refunds', { params }),
    updateRefundStatus: (id, status) => api.put(`/v1/finance/refunds/${id}/status`, { status }),

    // Donations
    createDonationOrder: (data) => api.post('/v1/donations/order', data),
    verifyDonation: (data) => api.post('/v1/donations/verify', data),
    getDonations: (params) => api.get('/v1/donations', { params }),
    releaseDonation: (id) => api.put(`/v1/donations/${id}/release`),

    // Vendors - REMOVED LEGACY ROUTES to avoid conflict with Plugin Routes
    // getVendors: (params) => api.get('/vendors', { params }),
    // createVendor: (data) => api.post('/vendors', data),
    // updateVendorStatus: (id, status) => api.put(`/vendors/${id}/status`, { status }),




    // LMS (Courses, Exams, Quizzes)
    getCourses: (params) => api.get('/v1/courses', { params }),
    getCourseById: (id) => api.get(`/v1/courses/${id}`),
    createCourse: (data) => api.post('/v1/courses', data),
    updateCourse: (id, data) => api.put(`/v1/courses/${id}`, data),
    deleteCourse: (id) => api.delete(`/v1/courses/${id}`),
    checkEnrollment: (id) => api.get(`/v1/courses/${id}/is-enrolled`),

    getExams: (params) => api.get('/v1/exams', { params }),
    getExamById: (id) => api.get(`/v1/exams/${id}`),
    createExam: (data) => api.post('/v1/exams', data),
    updateExam: (id, data) => api.put(`/v1/exams/${id}`, data),
    deleteExam: (id) => api.delete(`/v1/exams/${id}`),

    getQuizzes: (params) => api.get('/v1/quizzes', { params }),
    getQuizById: (id) => api.get(`/v1/quizzes/${id}`),
    createQuiz: (data) => api.post('/v1/quizzes', data),
    updateQuiz: (id, data) => api.put(`/v1/quizzes/${id}`, data),
    deleteQuiz: (id) => api.delete(`/v1/quizzes/${id}`),

    // Course Categories (Added)
    getCourseCategories: () => api.get('/v1/course-categories'),
    createCourseCategory: (data) => api.post('/v1/course-categories', data),
    updateCourseCategory: (id, data) => api.put(`/v1/course-categories/${id}`, data),
    deleteCourseCategory: (id) => api.delete(`/v1/course-categories/${id}`),

    // Assignments (LMS)
    getAssignments: (params) => api.get('/v1/lms/assignments', { params }),
    getAssignmentById: (id) => api.get(`/v1/lms/assignments/${id}`),
    createAssignment: (data) => api.post('/v1/lms/assignments', data),
    updateAssignment: (id, data) => api.put(`/v1/lms/assignments/${id}`, data),
    deleteAssignment: (id) => api.delete(`/v1/lms/assignments/${id}`),

    // Course Progress / Enrollments
    getCourseProgress: (params) => api.get('/v1/lms/progress', { params }),
    getCourseEnrollments: (params) => api.get('/v1/lms/enrollments', { params }),
    updateProgress: (id, data) => api.put(`/v1/lms/progress/${id}`, data),

    // Vendors (Plugin Integration)
    getVendors: (params) => api.get('/v1/vendor/list', { params }),
    createVendor: (data) => api.post('/v1/vendor/admin/create', data), // Using new Admin Helper Logic
    updateVendorStatus: (id, status) => api.put(`/v1/vendor/${id}/status`, { status }),

    // Vendor Specific (For Vendor Dashboard)
    getVendorProfile: () => api.get('/v1/vendor/me'),
    getVendorProducts: () => api.get('/v1/vendor/products'),
    getVendorOrders: () => api.get('/v1/vendor/orders')
};

export const pluginService = {
    getAll: () => api.get('/v1/admin/plugins'),
    toggle: (slug, active) => active 
        ? api.put(`/v1/admin/plugins/${slug}/activate`) 
        : api.put(`/v1/admin/plugins/${slug}/deactivate`),
    getDashboard: () => api.get('/v1/affiliates/dashboard'),
    apply: () => api.post('/v1/affiliates/apply'),
    getLinks: () => api.get('/v1/affiliates/links')
};

export const affiliateService = {
    // Admin - Get all affiliates
    getAll: (params) => api.get('/v1/admin/affiliates', { params }),
    createAffiliate: (data) => api.post('/v1/admin/affiliates', data),
    updateStatus: (id, status) => api.put(`/v1/admin/affiliates/${id}/status`, { status }),
    getCommissions: (params) => api.get('/v1/admin/affiliates/commissions', { params }),
    getReferrals: (params) => api.get('/v1/admin/affiliates/referrals', { params }),
    getPayments: (params) => api.get('/v1/admin/affiliates/payments', { params }),
    processCommission: (orderId) => api.post('/v1/admin/affiliates/process-commission', { orderId }),

    // Admin - Payout Management
    getAllPayouts: (params) => api.get('/v1/admin/affiliates/payout', { params }),
    processPayout: (id, data) => api.put(`/v1/admin/affiliates/payout/process/${id}`, data),
    cancelPayout: (id, reason) => api.put(`/v1/admin/affiliates/payout/cancel/${id}`, { reason }),

    // User - Affiliate Dashboard
    getDashboard: () => api.get('/v1/affiliates/dashboard'),
    applyForAffiliate: (data) => api.post('/v1/affiliates/apply', data),
    getAffiliateLink: () => api.get('/v1/affiliates/link'),
    getMyCommissions: (params) => api.get('/v1/affiliates/commissions', { params }),
    getMyReferrals: (params) => api.get('/v1/affiliates/referrals', { params }),
    getMyPayments: (params) => api.get('/v1/affiliates/payments', { params }),

    // User - Payout Requests
    requestPayout: (data) => api.post('/v1/affiliates/payout/request', data),
    getPayoutHistory: (params) => api.get('/v1/affiliates/payout/history', { params }),
    updatePaymentDetails: (data) => api.put('/v1/affiliates/payment-details', data)
};

export const entertainmentService = {
    // Music Genres
    getMusicGenres: () => api.get('/v1/music-genres'),
    createMusicGenre: (data) => api.post('/v1/music-genres', data),
    updateMusicGenre: (id, data) => api.put(`/v1/music-genres/${id}`, data),
    deleteMusicGenre: (id) => api.delete(`/v1/music-genres/${id}`),
};

export const mediaService = {
    uploadFile: async (file, folder = 'general') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        // Defensive check for token persistence issues
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            console.warn('[MediaService] Attempting upload without token in storage');
        }

        const response = await api.post('/v1/media/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    uploadMultipleFiles: async (files, folder = 'general') => {
        const formData = new FormData();
        Array.from(files).forEach(file => {
            formData.append('files', file);
        });
        formData.append('folder', folder);

        // Defensive check for token persistence issues
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            console.warn('[MediaService] Attempting multiple upload without token in storage');
        }

        const response = await api.post('/v1/media/upload-multiple', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },
    deleteFile: (id) => api.delete(`/v1/media/${id}`)
};

export const walletService = {
    getMyWallet: () => api.get('/v1/wallet/me'),
    addMoney: (amount) => api.post('/v1/wallet/add-money', { amount }),
    redeemCoins: (coins) => api.post('/v1/wallet/redeem', { coins }),

    // Admin
    adminTransaction: (data) => api.post('/v1/wallet/admin/transaction', data)
};

export const settingsService = {
    // Public settings (from core module)
    getSettings: (category) => api.get(`/v1/settings/${category}`),
    updateSettings: (category, settings) => api.put(`/v1/settings/${category}`, { settings }),
    getAllSettings: () => api.get('/v1/settings'),

    // Admin settings (from admin module - requires authentication)
    getAllSettingsAdmin: () => api.get('/v1/admin/settings'),
    getSettingsByCategory: (category, masked = false) => api.get(`/v1/admin/settings/${category}`, { params: { masked } }),
    updateSettingsAdmin: (category, settings) => api.put(`/v1/admin/settings/${category}`, settings),
    updateSettingValue: (category, key, value) => api.patch(`/v1/admin/settings/${category}/${key}`, { value }),
    getSettingsMetadata: () => api.get('/v1/admin/settings/metadata/categories'),
    initializeSettings: () => api.post('/v1/admin/settings/initialize'),
    clearSettingsCache: () => api.post('/v1/admin/settings/cache/clear'),
    exportSettings: () => api.get('/v1/admin/settings/export')
};

export const certificateService = {
    verifyCertificate: (serialNumber) => api.get(`/v1/certificate/verify/${serialNumber}`),
    getSettings: () => api.get('/v1/certificate/settings'),
    getMyCertificates: () => api.get('/v1/certificate/my-certificates'),
    saveSettings: (settings) => api.put('/v1/certificate/settings', settings), // Assuming PUT endpoint exists or needs creation
    generateSerial: (data) => api.post('/v1/certificate/generate', data)
};

export const bannerService = {
    getBanners: (params) => api.get('/v1/banners', { params }),
    getPlacement: (placement) => api.get(`/v1/banners/placement/${placement}`),
    createBanner: (data) => api.post('/v1/banners', data),
    updateBanner: (id, data) => api.put(`/v1/banners/${id}`, data),
    deleteBanner: (id) => api.delete(`/v1/banners/${id}`),
    reorderBanners: (banners) => api.post('/v1/banners/reorder', { banners })
};



export const userService = {
    toggleWishlist: (productId) => api.post('/v1/users/wishlist/toggle', { productId }),
    getWishlist: () => api.get('/v1/users/wishlist'),
    createUser: (userData) => api.post('/v1/users', userData),
    enrollCourse: (courseId) => api.post('/v1/users/enroll', { courseId }),
    resetPassword: (id, password) => api.put(`/v1/users/${id}/reset-password`, { password })
};

export const contactService = {
    submitContact: (data) => api.post('/v1/contact', data),
    getContacts: (params) => api.get('/v1/contact', { params }),
    deleteContact: (id) => api.delete(`/v1/contact/${id}`),
    updateContactStatus: (id, status) => api.put(`/v1/contact/${id}/status`, { status })
};

export const feedbackService = {
    submitFeedback: (data) => api.post('/v1/feedback', data),
    getFeedbacks: (params) => api.get('/v1/feedback', { params }),
    updateStatus: (id, status) => api.put(`/v1/feedback/${id}`, { status }),
    respondToFeedback: (id, response) => api.post(`/v1/feedback/${id}/respond`, { responseMessage: response }),
    deleteFeedback: (id) => api.delete(`/v1/feedback/${id}`)
};

export const notificationService = {
    getAll: () => api.get('/v1/notifications'),
    markRead: (id) => api.get(`/v1/notifications/${id}/read`),
    markAllRead: () => api.put('/v1/notifications/read-all'),
    broadcast: (data) => api.post('/v1/notifications/broadcast', data),
    delete: (id) => api.delete(`/v1/notifications/${id}`)
};

export const searchService = {
    globalSearch: (query) => api.get('/v1/search/global', { params: { q: query } }),
    searchCourses: (query) => api.get('/v1/search/courses', { params: { q: query } }),
    getProductCategories: () => api.get('/v1/marketplace/categories'),
    getSubCategories: (params) => api.get('/v1/marketplace/subcategories', { params }),
    createSubCategory: (data) => api.post('/v1/marketplace/subcategories', data),
    updateSubCategory: (id, data) => api.put(`/v1/marketplace/subcategories/${id}`, data),
    deleteSubCategory: (id) => api.delete(`/v1/marketplace/subcategories/${id}`),

    getBrands: (params) => api.get('/v1/marketplace/brands', { params }),
    getAttributes: (params) => api.get('/v1/marketplace/attributes', { params }),

    // Exams & Learning
    getExams: (params) => api.get('/v1/exams', { params }),
    getExamById: (id) => api.get(`/v1/exams/${id}`),
    submitExamResult: (id, data) => api.post(`/v1/exams/${id}/submit`, data),
    getExamResults: (id) => api.get(`/v1/exams/${id}/results`),
    getQuizzes: (params) => api.get('/v1/quizzes', { params }),
    getQuizById: (id) => api.get(`/v1/quizzes/${id}`),
    submitQuizResult: (id, data) => api.post(`/v1/quizzes/${id}/submit`, data),
    getQuizResults: (id) => api.get(`/v1/quizzes/${id}/results`),

    // Search
    searchContent: (query) => api.get('/v1/search/content', { params: { q: query } })
};

export const analyticsService = {
    getAdminStats: () => api.get('/v1/admin/analytics'),
    getModuleStats: (module) => api.get(`/v1/admin/analytics/${module}`),
    trackEngagement: (module, id, action) => api.post(`/v1/analytics/${module}/${id}/${action}`),
    getTrending: (module) => api.get(`/v1/analytics/${module}/trending`)
};

export const shippingService = {
    // Shipping Rules
    getRules: (params) => api.get('/v1/admin/shipping/rules', { params }),
    getRuleById: (id) => api.get(`/v1/admin/shipping/rules/${id}`),
    createRule: (data) => api.post('/v1/admin/shipping/rules', data),
    updateRule: (id, data) => api.put(`/v1/admin/shipping/rules/${id}`, data),
    deleteRule: (id) => api.delete(`/v1/admin/shipping/rules/${id}`),

    // Carriers
    getCarriers: (params) => api.get('/v1/admin/shipping/carriers', { params }),
    updateCarrier: (id, data) => api.put(`/v1/admin/shipping/carriers/${id}`, data),

    // Shipping Orders
    getShippingOrders: (params) => api.get('/v1/admin/shipping/orders', { params }),
    updateTracking: (id, data) => api.put(`/v1/admin/shipping/orders/${id}/tracking`, data)
};

export const financeService = {
    // Financial Overview
    getFinancialOverview: () => api.get('/v1/admin/finance/overview'),

    // Transactions
    getTransactions: (params) => api.get('/v1/admin/finance/transactions', { params }),

    // Reports
    getFinancialReports: (params) => api.get('/v1/admin/finance/reports', { params }),

    // Revenue Stats
    getRevenueStats: (params) => api.get('/v1/admin/finance/revenue', { params }),

    // Payouts
    getPayouts: (params) => api.get('/v1/finance/payouts', { params }),
    updatePayoutStatus: (id, status, notes) => api.put(`/v1/finance/payouts/${id}`, { status, notes }),
    processBulkPayouts: () => api.post('/v1/finance/payouts/process-all')
};

export const astrologyService = {
    // Astrologer Profiles
    getProfiles: (params) => api.get('/v1/admin/astrology/profiles', { params }),
    getProfileById: (id) => api.get(`/v1/admin/astrology/profiles/${id}`),
    updateProfile: (id, data) => api.put(`/v1/admin/astrology/profiles/${id}`, data),
    deleteProfile: (id) => api.delete(`/v1/admin/astrology/profiles/${id}`),

    // Bookings
    getBookings: (params) => api.get('/v1/astrology/consultations', { params }),
    updateBookingStatus: (id, status) => api.put(`/v1/astrology/consultations/${id}/status`, { status })
};
export { api };
export default api;
