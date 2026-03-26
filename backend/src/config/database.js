const { Sequelize } = require('sequelize');
const logger = require('../shared/config/logger');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
const fs = require('fs');
// Try to load .env.production first, then .env
const prodEnvPath = path.join(__dirname, '../../.env.production');
const devEnvPath = path.join(__dirname, '../../.env');

if (process.env.NODE_ENV === 'production') {
  if (fs.existsSync(prodEnvPath)) {
    dotenv.config({ path: prodEnvPath });
  } else if (fs.existsSync(devEnvPath)) {
    dotenv.config({ path: devEnvPath });
    logger.info('Production: .env.production missing, falling back to .env');
  }
} else {
  dotenv.config({ path: devEnvPath });
}

// Database configuration
const dbConfig = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'bharat_dev',
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 5433,
    dialect: process.env.DB_DIALECT || 'postgres',
    dialectOptions: {
      ssl: false
    },
    logging: (msg) => logger.debug(msg),
    // SQLite support for local development
    ...(process.env.DB_DIALECT === 'sqlite' && {
      storage: process.env.DB_STORAGE || path.join(__dirname, '../../database.sqlite'),
      dialect: 'sqlite'
    })
  },
  test: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'bharat_test',
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD || process.env.DB_PASS,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    retry: {
      max: 3, // Automatically retry transient errors
      match: [/SequelizeConnectionError/, /SequelizeConnectionRefusedError/, /SequelizeHostNotFoundError/, /SequelizeHostNotReachableError/, /SequelizeInvalidConnectionError/, /SequelizeConnectionTimedOutError/, /TimeoutError/]
    },
    dialectOptions: {
      ssl: (process.env.DB_SSL && process.env.DB_SSL.toLowerCase() === 'true') ? {
        require: true,
        rejectUnauthorized: false
      } : false,  // MUST be `false`, NOT `undefined` — pg treats undefined as "try SSL"
      // Kill queries running longer than 30s — prevents runaway aggregations
      statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || 30000),
      idle_in_transaction_session_timeout: 60000,
      application_name: 'bharat-api'
    }
  }
}

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

// Create Sequelize instance
const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    storage: config.storage, // Only for SQLite
    logging: config.logging,
    dialectOptions: config.dialectOptions,
    pool: {
      // Scale: 10 connections for shared hosting (higher values often crash on cPanel)
      max: parseInt(process.env.DB_POOL_MAX || (env === 'production' ? 20 : 10)),
      min: parseInt(process.env.DB_POOL_MIN || (env === 'production' ? 2 : 0)),
      acquire: parseInt(process.env.DB_POOL_ACQ || 60000),  // wait up to 60s to get connection
      idle: parseInt(process.env.DB_POOL_IDLE || 10000),   // release idle connections after 10s
      evict: 5000, // Remove dead connections frequently
    }
  }
);

// HEARTBEAT: Keep the connection alive in shared hosting environments
if (env === 'production') {
  setInterval(async () => {
    try {
      await sequelize.query('SELECT 1');
      logger.debug('💓 DB Heartbeat successful');
    } catch (err) {
      logger.error('💔 DB Heartbeat failed: ' + err.message);
      // If heartbeat fails, try to re-authenticate once to see if it's a transient drop
      try {
        await sequelize.authenticate();
        logger.info('♻️  DB Re-authenticated successfully after heartbeat failure');
      } catch (authErr) {
        logger.error('❌ DB Re-authentication failed: ' + authErr.message);
      }
    }
  }, parseInt(process.env.DB_HEARTBEAT_INTERVAL || '60000')); // Every 60s
}


// Test the connection with retry logic
const connectDB = async (retries = 5, delay = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await sequelize.authenticate();
      logger.info(`✅ Database connected successfully (attempt ${attempt})`);

      // Database sync skipped (relying on migrations)

      logger.info('Database sync skipped (relying on migrations)');
      return; // success
    } catch (error) {
      // SELF-HEALING: If SSL is not supported, disable it and retry immediately
      if (error.message.includes('SSL')) {
        logger.warn('⚠️  SSL Connection not supported by server. Bypassing SSL and retrying...');
        if (sequelize.options.dialectOptions) {
          sequelize.options.dialectOptions.ssl = false;
        }
        try {
          await sequelize.authenticate();
          logger.info('✅ Database connected successfully (SSL Bypass Active)');
          return;
        } catch (retryError) {
          logger.error(`❌ SSL Bypass retry failed: ${retryError.message}`);
        }
      }

      logger.error(`❌ DB connect attempt ${attempt}/${retries} failed: ${error.message}`);
      if (attempt < retries) {
        const wait = delay * attempt; // exponential-ish backoff
        logger.info(`⏳ Retrying in ${wait / 1000}s...`);
        await new Promise(r => setTimeout(r, wait));
      } else {
        logger.error('CRITICAL: All DB connection attempts exhausted.');
        // Do NOT exit — let the server run; health check will show degraded state
      }
    }
  }
};

module.exports = { sequelize, connectDB, config };