const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Paths to check permissions for
const WRITABLE_PATHS = [
    '.env',
    'logs',
    'uploads',
    'uploads/avatars',
    'uploads/documents'
];

// Model Dependency Order (Topological Sort from force_sync_master.js)
const MODEL_LOAD_ORDER = [
    // Level 0: Foundation
    // Level 0: Foundation
    '../../models/Language',
    '../../modules/identity/Role',
    '../../models/Category',
    '../../modules/marketplace/Attribute',
    '../modules/core/Settings',
    '../../modules/core/Settings',

    // Level 1: Secondary Users/Entities
    '../../modules/identity/User',
    '../../models/AttributeValue',
    '../../modules/marketplace/Brand',
    '../../modules/marketplace/GaushalaProfile',
    '../../modules/identity/Astrologer',
    '../../models/Coupon',

    // Level 2: Content High-Level
    '../../modules/marketplace/Product',
    '../../models/Course',
    '../../modules/learning/CourseCategory',
    '../../modules/entertainment/Music',
    '../../modules/entertainment/Podcast',
    '../../modules/entertainment/Meditation',
    '../../modules/content/News',
    '../../modules/content/Knowledgebase',
    '../../modules/content/Banner',
    '../../modules/content/Community',

    // Level 3: Learning Modules
    '../../modules/learning/ExamCategory',
    '../../modules/learning/QuizCategory',
    '../../modules/learning/QuestionBank',
    '../../modules/learning/Exam',
    '../../modules/learning/Quiz',
    '../../models/CourseCurriculum',

    // Level 4: Deep Dependencies
    '../../modules/learning/Question',
    '../../models/CourseLesson',
    '../../modules/marketplace/Cow',
    '../../modules/content/CommunityPost',

    // Level 5: Transactions
    '../../models/Order',
    '../../models/Cart',
    '../../models/Wishlist',
    '../../models/Review'
];

class InstallerService {

    /**
     * Step 1: Check System Requirements & Permissions
     */
    static checkRequirements() {
        const results = {
            nodeVersion: process.version,
            permissions: {}
        };

        const rootDir = path.resolve(__dirname, '../../../');

        WRITABLE_PATHS.forEach(p => {
            const fullPath = path.join(rootDir, p);
            let isWritable = false;

            try {
                // If exists, check permission
                if (fs.existsSync(fullPath)) {
                    fs.accessSync(fullPath, fs.constants.W_OK);
                    isWritable = true;
                } else {
                    // If doesn't exist, check parent dir permission to create it
                    const parentDir = path.dirname(fullPath);
                    fs.accessSync(parentDir, fs.constants.W_OK);
                    // Try creating it to be sure
                    if (p.includes('.')) {
                        // File
                        fs.closeSync(fs.openSync(fullPath, 'w'));
                    } else {
                        // Directory
                        fs.mkdirSync(fullPath, { recursive: true });
                    }
                    isWritable = true;
                }
            } catch (e) {
                isWritable = false;
            }

            results.permissions[p] = isWritable;
        });

        return results;
    }

    /**
     * Step 2: Validate Database Connection
     */
    static async validateDatabase({ host, port, user, password, database }) {
        const sequelize = new Sequelize(database, user, password, {
            host: host,
            port: port || 5432,
            dialect: 'postgres',
            logging: false
        });

        try {
            await sequelize.authenticate();
            await sequelize.close();
            return { success: true, message: 'Connection successful' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    /**
     * Step 3: Sync Database
     */
    static async setupDatabase(config) {
        // Log config (mask password)
        console.log('Setup Database Config:', { ...config, password: '***' });

        // Initialize Sequelize with provided config
        const sequelize = new Sequelize(config.database, config.user, config.password, {
            host: config.host,
            port: config.port || 5432,
            dialect: 'postgres',
            logging: console.log,
            dialectOptions: {
                ssl: process.env.DB_SSL === 'true' ? {
                    require: true,
                    rejectUnauthorized: false
                } : false
            }
        });

        // 3. Load Models with Strict Topological Order
        // Define a helper to require modules relative to THIS file
        const requireModel = (relativePath) => {
            try {
                // Determine absolute path based on where this Service is located: src/modules/installer
                // so we go up one level to src/modules, then check inputs
                // Actually MODEL_LOAD_ORDER uses '../' relative to this file
                const fullPath = path.resolve(__dirname, relativePath);
                require(fullPath);
            } catch (e) {
                console.warn(`Failed to load ${relativePath}: ${e.message}`);
            }
        };

        // Load predefined core models
        MODEL_LOAD_ORDER.forEach(m => requireModel(m));

        // Load any remaining models in models/ and modules/ directories (Catch-all)
        // ... (Skipping complex catch-all for now to rely on the robust list)

        // 4. Force Sync
        await sequelize.authenticate();
        await sequelize.sync({ force: true });

        return { success: true, message: 'Database configured and synchronized.' };
    }

    /**
     * Step 4: Seed Data
     * (Wraps logic from seeder.js but callable programmatically)
     */
    static async seedData() {
        // We will execute the seeder script logic here, or shell out to it
        // For stability, shelling out to the existing seeder.js is safer context-wise
        const rootDir = path.resolve(__dirname, '../../../');
        const seederPath = path.join(rootDir, 'seeder.js');

        const { exec } = require('child_process');
        return new Promise((resolve, reject) => {
            exec(`node "${seederPath}"`, (error, stdout, stderr) => {
                if (error) {
                    console.error(stderr);
                    return reject(error);
                }
                resolve({ success: true, logs: stdout });
            });
        });
    }

    /**
     * Step 5: Create Super Admin
     */
    static async createAdmin({ name, email, password }) {
        const User = require('../identity/User'); // Ensure Model is loaded

        // Check if exists
        const exists = await User.findOne({ where: { email } });
        if (exists) {
            // Update password maybe?
            const hashedPassword = await bcrypt.hash(password, 10);
            await exists.update({ password: hashedPassword, role: 'admin' });
            return { success: true, message: 'Admin updated.' };
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'admin',
            isVerified: true
        });

        return { success: true, message: 'Admin created successfully.' };
    }
}

module.exports = InstallerService;
