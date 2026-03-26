// Feature Flags / Module Configuration
// Mimics the 'modules_statuses.json' found in PHP scripts
// Toggles core system modules without deleting code.

module.exports = {
    modules: {
        // 1. LMS (Learning Management System)
        learning: {
            enabled: true,
            features: {
                courses: true,
                exams: true,
                quizzes: true,
                certificates: true,
                liveClasses: true // Zoom/Meeting integration
            }
        },

        // 2. Marketplace (E-commerce)
        marketplace: {
            enabled: true,
            features: {
                products: true,
                cart: true,
                orders: true,
                shipping: true,
                finance: true
            }
        },

        // 3. Indian Ethos
        astrology: {
            enabled: true,
            features: {
                kundli: true,
                matchmaking: true,
                consultation: true
            }
        },
        gaushala: {
            enabled: true,
            features: {
                adoption: true,
                donations: true
            }
        },

        // 4. Entertainment / Content
        entertainment: {
            enabled: true,
            features: {
                music: true,
                podcasts: true,
                meditation: true
            }
        },
        content: {
            enabled: true, // Blogs, News
            features: {
                news: true,
                knowledgebase: true,
                pages: true
            }
        },

        // 5. Core System
        notifications: { enabled: true },
        ai: { enabled: true },
        chat: { enabled: true }
    },

    // Global Settings
    settings: {
        maintenanceMode: false,
        environment: process.env.NODE_ENV || 'development'
    }
};
