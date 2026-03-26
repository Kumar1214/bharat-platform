const { sequelize } = require('./config/database');
const logger = require('./utils/logger');

// Import all models explicitly to test them one by one
const models = [
    require('./models/PlatformSettings'),
    require('./models/User'), // Assuming this exists or is in modules
    require('./models/Course'),
    require('./models/Product'),
    require('./models/Order'),
    require('./models/Category'),
    require('./models/AffiliateTracking'),
    // Add others if needed
];

const testSync = async () => {
    try {
        await sequelize.authenticate();
        console.log('DB Connected.');

        // Sync one by one
        for (const model of Object.values(sequelize.models)) {
            console.log(`Syncing model: ${model.name}...`);
            try {
                await model.sync({ alter: true });
                console.log(`✅ ${model.name} synced.`);
            } catch (err) {
                console.error(`❌ Error syncing ${model.name}:`, err.message);
                console.error(err.sql); // Log the causing SQL if available
            }
        }
    } catch (err) {
        console.error('Fatal:', err);
    } finally {
        process.exit();
    }
};

testSync();
