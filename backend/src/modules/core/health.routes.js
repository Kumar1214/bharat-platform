const express = require('express');
const router = express.Router();
const { sequelize } = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * @desc    Get API health status
 * @route   GET /api/health
 * @access  Public
 */
router.get('/health', async (req, res) => {
    try {
        // Test database connection
        await sequelize.authenticate();
        
        // Count tables to confirm DB is not empty
        const isSQLite = sequelize.getDialect() === 'sqlite';
        const query = isSQLite 
            ? "SELECT count(*) as count FROM sqlite_master WHERE type='table'"
            : "SELECT count(*) as count FROM information_schema.tables WHERE table_schema = 'public'";
        
        const [results] = await sequelize.query(query);
        const tableCount = isSQLite ? results[0].count : results[0].count;

        return res.json({
            success: true,
            status: 'UP',
            environment: process.env.NODE_ENV,
            database: 'connected',
            tables: parseInt(tableCount),
            timestamp: new Date().toISOString(),
            platform: 'Bharat World API'
        });
    } catch (err) {
        logger.error(`Health check failed: ${err.message}`);
        return res.status(503).json({
            success: false,
            status: 'DOWN',
            error: err.message,
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;
