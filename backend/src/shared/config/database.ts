import { Sequelize } from 'sequelize';
import logger from './logger';
import dotenv from 'dotenv';

dotenv.config();

const env = process.env.NODE_ENV || 'development';
const isProduction = env === 'production';

const sequelize = new Sequelize(
  process.env.DB_NAME || (isProduction ? '' : 'bharat_dev'),
  process.env.DB_USER || '',
  process.env.DB_PASSWORD || process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: (process.env.DB_DIALECT || 'postgres') as 'postgres' | 'mysql' | 'sqlite' | 'mssql',
    storage: process.env.DB_STORAGE || undefined,
    logging: env === 'development' ? (msg) => logger.debug(msg) : false,
    retry: {
      max: 3,
      match: [/SequelizeConnectionError/, /SequelizeConnectionRefusedError/, /SequelizeHostNotFoundError/, /SequelizeHostNotReachableError/, /SequelizeInvalidConnectionError/, /SequelizeConnectionTimedOutError/, /TimeoutError/]
    },
    pool: {
      max: parseInt(process.env.DB_POOL_MAX || (isProduction ? '10' : '10'), 10),
      min: parseInt(process.env.DB_POOL_MIN || (isProduction ? '2' : '0'), 10),
      acquire: parseInt(process.env.DB_POOL_ACQUIRE || '60000', 10),
      idle: parseInt(process.env.DB_POOL_IDLE || '10000', 10)
    },
    dialectOptions: (isProduction) ? {
      ssl: (process.env.DB_SSL && process.env.DB_SSL.toLowerCase() === 'true') ? {
        require: true,
        rejectUnauthorized: false
      } : false,
      statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || '30000'),
      idle_in_transaction_session_timeout: 60000,
      application_name: 'bharat-api-ts'
    } : {
      ssl: false
    },
    define: {
      timestamps: true,
      paranoid: false
    }
  }
);

const connectDB = async (retries = 5, delay = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await sequelize.authenticate();
      logger.info(`[DB] ✅ Database Connected Successfully (attempt ${attempt})`);

      // Load all models before syncing
      try {
        require('../models')();
      } catch (modErr) {
        logger.warn('[DB] Models auto-load skipped or failed:', (modErr as Error).message);
      }

      // Sync models with database
      await sequelize.sync({ alter: false });
      logger.info('[DB] ✅ Models Synced');

      if (sequelize.getDialect() === 'postgres') {
        // SELF-HEALING: Auto-fix known schema issues
        try {
          await sequelize.query('ALTER TABLE "News" ALTER COLUMN "title" TYPE TEXT;');
          await sequelize.query('ALTER TABLE "News" ALTER COLUMN "url" TYPE TEXT;');
          logger.info('[DB] 🛠️ Auto-Migration: News title/url converted to TEXT');
        } catch (err) {
          logger.warn('[DB] Auto-Migration skipped (likely already applied):', (err as Error).message);
        }
      }
      return; // Success
    } catch (error) {
      logger.error(`[DB] ❌ DB connect attempt ${attempt}/${retries} failed: ${(error as Error).message}`);
      if (attempt < retries) {
        const wait = delay * attempt;
        logger.info(`[DB] ⏳ Retrying in ${wait / 1000}s...`);
        await new Promise(r => setTimeout(r, wait));
      } else {
        logger.error('[DB] CRITICAL: All DB connection attempts exhausted.');
        throw error;
      }
    }
  }
};

export { sequelize, connectDB };