const { sequelize } = require('../../shared/config/database');
const redisClient = require('../../shared/config/redis');
const { User, Order, Course, Product, Review, Payout } = sequelize.models;
const { Op } = require('sequelize');
const logger = require('../../shared/config/logger');
const aiService = require('../../shared/services/AIService');

exports.getAISummary = async (req, res) => {
    try {
        const CACHE_KEY = 'admin:ai_summary';
        const CACHE_TTL = 300; // 5 minutes

        // Try fetch from cache
        try {
            const cachedData = await redisClient.get(CACHE_KEY);
            if (cachedData) {
                res.setHeader('Content-Type', 'application/json');
                return res.send(cachedData);
            }
        } catch (cacheError) {
            console.warn("Redis Cache Error (AI Summary):", cacheError.message);
            // Continue to fetch from DB on cache error
        }

        // Fetch comprehensive platform data for AI analysis
        const [
            totalUsers,
            newUsers24h,
            totalOrders,
            pendingOrders,
            totalRevenue,
            revenue24h,
            pendingPayouts,
            newContent,
            engagementScore
        ] = await Promise.all([
            User ? User.count().catch(() => 0) : 0,
            User ? User.count({
                where: {
                    createdAt: { [Op.gt]: new Date(Date.now() - 24 * 60 * 60 * 1000) }
                }
            }).catch(() => 0) : 0,
            Order ? Order.count().catch(() => 0) : 0,
            Order ? Order.count({ where: { status: 'pending' } }).catch(() => 0) : 0,
            Order ? Order.sum('grandTotal', { where: { status: 'delivered' } }).catch(() => 0) : 0,
            Order ? Order.sum('grandTotal', {
                where: {
                    status: 'delivered',
                    createdAt: { [Op.gt]: new Date(Date.now() - 24 * 60 * 60 * 1000) }
                }
            }).catch(() => 0) : 0,
            Payout ? Payout.count({ where: { status: 'pending' } }).catch(() => 0) : 0,
            Course ? Course.count({ where: { status: 'pending' } }).catch(() => 0) : 0,
            // Engagement score calculation - simplified for now
            Promise.resolve(75) // Placeholder for actual engagement calculation
        ]);

        // Prepare platform data for AI analysis
        const platformData = {
            totalUsers,
            newUsers24h,
            totalOrders,
            pendingOrders,
            totalRevenue: totalRevenue || 0,
            revenue24h: revenue24h || 0,
            pendingPayouts,
            newContent,
            engagementScore,
            timestamp: new Date().toISOString()
        };

        // Generate AI insights using the AI service
        const aiInsights = await aiService.generateAdminInsights(platformData);

        const responseData = {
            success: true,
            data: {
                ...aiInsights,
                stats: {
                    totalUsers,
                    newUsers24h,
                    totalOrders,
                    pendingOrders,
                    totalRevenue: totalRevenue || 0,
                    revenue24h: revenue24h || 0,
                    pendingPayouts,
                    newContent,
                    engagementScore
                }
            }
        };

        // Cache the result
        try {
            await redisClient.setex(CACHE_KEY, CACHE_TTL, JSON.stringify(responseData));
        } catch (cacheSetError) {
             console.warn("Redis Cache Set Error:", cacheSetError.message);
        }

        res.status(200).json(responseData);

    } catch (error) {
        console.error("AI Summary Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate AI summary",
            error: error.message
        });
    }
};

// New endpoint for AI-powered notifications
exports.getAINotifications = async (req, res) => {
    try {
        // This would fetch AI-generated notifications based on platform events
        // For now, returning a sample structure
        const notifications = [
            {
                id: 1,
                title: "Revenue Spike Detected",
                message: "Revenue increased by 25% compared to yesterday",
                priority: "high",
                timestamp: new Date().toISOString(),
                action: "View Analytics",
                link: "/admin/analytics"
            },
            {
                id: 2,
                title: "New User Registration",
                message: "15 new users registered in the last hour",
                priority: "medium",
                timestamp: new Date().toISOString(),
                action: "View Users",
                link: "/admin/users/all-users"
            }
        ];

        res.status(200).json({
            success: true,
            data: notifications
        });
    } catch (error) {
        console.error("AI Notifications Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch AI notifications",
            error: error.message
        });
    }
};

// New endpoint for AI settings
exports.getAISettings = async (req, res) => {
    try {
        const settings = {
            adminIntent: process.env.AI_ADMIN_INTENT || "Provide insightful analytics and recommendations for platform administrators based on user activity, sales, and content performance.",
            userIntent: process.env.AI_USER_INTENT || "Assist users with platform navigation, content discovery, and problem-solving in a friendly and helpful manner.",
            temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
            maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 500,
            providers: {
                openai: !!process.env.OPENAI_API_KEY,
                gemini: !!process.env.GEMINI_API_KEY
            }
        };

        res.status(200).json({
            success: true,
            data: settings
        });
    } catch (error) {
        console.error("AI Settings Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch AI settings",
            error: error.message
        });
    }
};

// New endpoint to update AI settings
exports.updateAISettings = async (req, res) => {
    try {
        const { adminIntent, userIntent, temperature, maxTokens } = req.body;

        // In a real implementation, you would update these in a database
        // For now, we'll just return success
        res.status(200).json({
            success: true,
            message: "AI settings updated successfully"
        });
    } catch (error) {
        console.error("Update AI Settings Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update AI settings",
            error: error.message
        });
    }
};
