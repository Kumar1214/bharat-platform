export const USER_ROLES = {
    ADMIN: 'admin',
    LEARNER: 'learner',
    VENDOR: 'vendor',
    GAUSHALA_OWNER: 'gaushala_owner',
    ARTIST: 'artist',
    INSTRUCTOR: 'instructor',
    AUTHOR: 'author',
    ASTROLOGER: 'astrologer'
};

export const DASHBOARD_CONFIG = {
    [USER_ROLES.LEARNER]: {
        name: 'Learner',
        icon: '📚',
        color: '#4CAF50',
        primaryWidget: 'ContinueLearning',
        widgets: [
            'QuickStats',
            'ContinueLearning',
            'UpcomingSessions',
            'Achievements',
            'Messages',
            'RecentOrders'
        ],
        menuItems: [
            { path: '/learner/courses', label: 'My Courses', icon: '📚' },
            { path: '/learner/quizzes', label: 'Quizzes & Exams', icon: '📝' },
            { path: '/learner/certificates', label: 'Certificates', icon: '🎓' },
            { path: '/learner/wishlist', label: 'Wishlist', icon: '❤️' },
            { path: '/learner/orders', label: 'My Orders', icon: '🛒' },
            { path: '/learner/messages', label: 'Messages', icon: '💬' },
            { path: '/learner/analytics', label: 'Analytics', icon: '📊' }
        ]
    },

    [USER_ROLES.VENDOR]: {
        name: 'Vendor',
        icon: '🏪',
        color: '#FF9800',
        primaryWidget: 'PendingOrders',
        widgets: [
            'QuickStats',
            'PendingOrders',
            'SalesOverview',
            'LowStockAlerts',
            'Reviews',
            'Messages'
        ],
        menuItems: [
            { path: '/vendor/products', label: 'Products', icon: '📦' },
            { path: '/vendor/orders', label: 'Orders', icon: '📬' },
            { path: '/vendor/earnings', label: 'Earnings', icon: '💰' },
            { path: '/vendor/reviews', label: 'Reviews', icon: '⭐' },
            { path: '/vendor/analytics', label: 'Analytics', icon: '📊' },
            { path: '/vendor/promotions', label: 'Promotions', icon: '🏷️' }
        ]
    },

    [USER_ROLES.GAUSHALA_OWNER]: {
        name: 'Gaushala Owner',
        icon: '🐄',
        color: '#795548',
        primaryWidget: 'CowManagement',
        widgets: [
            'QuickStats',
            'CowManagement',
            'DonationOverview',
            'VisitorStats',
            'InventoryAlerts',
            'UpcomingEvents'
        ],
        menuItems: [
            { path: '/gaushala/cows', label: 'Cow Management', icon: '🐄' },
            { path: '/gaushala/health', label: 'Health & Vaccination', icon: '🏥' },
            { path: '/gaushala/donations', label: 'Donations', icon: '💰' },
            { path: '/gaushala/visitors', label: 'Visitors', icon: '👥' },
            { path: '/gaushala/inventory', label: 'Inventory', icon: '🌿' },
            { path: '/gaushala/events', label: 'Events', icon: '📅' }
        ]
    },

    [USER_ROLES.ARTIST]: {
        name: 'Artist',
        icon: '🎵',
        color: '#E91E63',
        primaryWidget: 'ReleaseMusic',
        widgets: [
            'QuickStats',
            'ReleaseMusic',
            'ListenerAnalytics',
            'RoyaltyOverview',
            'CollaborationRequests',
            'Reviews'
        ],
        menuItems: [
            { path: '/artist/music', label: 'Music Management', icon: '🎵' },
            { path: '/artist/albums', label: 'Albums', icon: '📀' },
            { path: '/artist/analytics', label: 'Analytics', icon: '📊' },
            { path: '/artist/royalties', label: 'Royalties', icon: '💰' },
            { path: '/artist/collaborations', label: 'Collaborations', icon: '🎤' }
        ]
    },

    [USER_ROLES.INSTRUCTOR]: {
        name: 'Instructor',
        icon: '👨‍🏫',
        color: '#2196F3',
        primaryWidget: 'StudentEngagement',
        widgets: [
            'QuickStats',
            'StudentEngagement',
            'CoursePerformance',
            'PendingReviews',
            'StudentMessages',
            'UpcomingSessions'
        ],
        menuItems: [
            { path: '/instructor/courses', label: 'Course Management', icon: '📚' },
            { path: '/instructor/students', label: 'Student Management', icon: '👥' },
            { path: '/instructor/assignments', label: 'Assignments', icon: '📝' },
            { path: '/instructor/sessions', label: 'Live Sessions', icon: '📅' },
            { path: '/instructor/earnings', label: 'Revenue', icon: '💰' }
        ]
    },

    [USER_ROLES.AUTHOR]: {
        name: 'Author',
        icon: '📖',
        color: '#9C27B0',
        primaryWidget: 'BookSales',
        widgets: [
            'QuickStats',
            'BookSales',
            'ReaderAnalytics',
            'WritingDashboard',
            'RoyaltyOverview',
            'Reviews'
        ],
        menuItems: [
            { path: '/author/books', label: 'Book Management', icon: '📖' },
            { path: '/author/writing', label: 'Writing/Editor', icon: '📝' },
            { path: '/author/readers', label: 'Reader Analytics', icon: '👥' },
            { path: '/author/royalties', label: 'Royalties', icon: '💰' }
        ]
    },

    [USER_ROLES.ASTROLOGER]: {
        name: 'Astrologer',
        icon: '🔮',
        color: '#673AB7',
        primaryWidget: 'UpcomingSessions',
        widgets: [
            'QuickStats',
            'UpcomingSessions',
            'EarningsOverview',
            'ClientReviews',
            'ServicePerformance',
            'PendingRequests'
        ],
        menuItems: [
            { path: '/astrology/schedule', label: 'Schedule', icon: '📅' },
            { path: '/astrology/requests', label: 'Requests', icon: '💬' },
            { path: '/astrology/analytics', label: 'Analytics', icon: '📊' },
            { path: '/astrology/earnings', label: 'Earnings', icon: '💰' },
            { path: '/astrology/tools', label: 'AI Tools', icon: '🔮' }
        ]
    }
};
