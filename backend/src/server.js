const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const fs = require('fs');

// ─── Load env first (before anything else) ──────────────────────────────────
const envFile = process.env.NODE_ENV === 'production' ? '../.env.production' : '../.env';
const envPath = path.join(__dirname, envFile);
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  // Fallback to parent .env
  const fallbackEnv = path.join(__dirname, '../../.env');
  if (fs.existsSync(fallbackEnv)) dotenv.config({ path: fallbackEnv });
}

// ─── Logger (must load before env validation) ───────────────────────────────
const logger = require('./utils/logger');

// ─── SECURITY: Validate environment variables ────────────────────────────────
// This must run AFTER dotenv.config but BEFORE any other initialization
try {
  const { validate: validateEnv } = require('./utils/envValidator');
  validateEnv(); // Will throw if validation fails
  logger.info('✅ Environment variables validated successfully');
} catch (error) {
  console.error('❌ CRITICAL: Environment validation failed');
  console.error(error.message);
  console.error('\n📝 Run: node backend/scripts/validateEnv.js to check your .env file');
  console.error('📝 Or generate secrets with: openssl rand -hex 64\n');
  process.exit(1); // Fail secure - don't start with invalid config
}
const { connectDB } = require('./config/database');
const NodeCache = require('node-cache');
const PluginManager = require('./shared/services/PluginManager');

// Initialize Cache (Hold high-traffic data for 5 minutes)
const apiCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// ─── Safe require helper: logs warning instead of crashing on missing deps ───
const safeRequire = (mod, fallbackFn) => {
  try {
    return require(mod);
  } catch (e) {
    logger.warn(`⚠️  Optional dependency missing: ${mod} — using no-op stub. Run: npm install ${mod}`);
    return fallbackFn;
  }
};

const noop = (_req, _res, next) => next();

const cors = safeRequire('cors', () => noop);
const cookieParser = safeRequire('cookie-parser', () => noop);
const hpp = safeRequire('hpp', () => noop);
const compression = safeRequire('compression', () => () => noop);

// ─── Security middleware ───────────────
const { configureHelmet, configureCors, sanitizeInput, globalLimiter } = require('./middleware/security');

// ─── RLS Session Variables middleware (SECURITY CRITICAL) ───────────────────
const { setSessionVars } = require('./middleware/setSessionVars');

// ─── Optional middlewares ────────────────────────────────────────────────────
let requestLogger = noop;
let errorHandler = (err, _req, res, _next) => {
  logger.error('Unhandled error: ' + err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
};

try { requestLogger = require('./middleware/logger'); } catch (e) { logger.warn('logger middleware missing'); }
try { errorHandler = require('./middleware/errorHandler'); } catch (e) { logger.warn('errorHandler middleware missing'); }

// ─── Initialize Express ──────────────────────────────────────────────────────
const app = express();

app.set('trust proxy', 1);
logger.info(`[Server] Trust Proxy set to: ${app.get('trust proxy')}`);
app.use(configureCors());
app.use(requestLogger);
app.use(compression());
app.use(configureHelmet());
app.use(globalLimiter);
app.use(hpp());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());
app.use(sanitizeInput);

// ─── Serve Uploaded Files (images, videos, documents) ────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ─── Priority Health Checks ──────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', api: 'root', env: process.env.NODE_ENV }));

app.get('/api/health', async (_req, res) => {
  try {
    // Check DB connection
    const { sequelize } = require('./config/database');
    await sequelize.authenticate();

    return res.json({
      status: 'ok',
      api: 'connected',
      database: 'connected',
      env: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    logger.error('❌ Health check failed (DB Issue): ' + err.message);
    return res.status(503).json({
      status: 'error',
      api: 'degraded',
      database: 'disconnected',
      message: err.message
    });
  }
});


const { checkCircuitBreaker } = require('./middleware/sandbox');

// ─── Route Registration (each route wrapped safely) ─────────────────────────
const safeRoute = (app, prefix, routePath, cacheTime = 0) => {
  try {
    const moduleMatch = routePath.match(/(?:modules|plugins)\/([^/]+)/);
    const moduleName = moduleMatch ? moduleMatch[1] : 'core';

    if (cacheTime > 0) {
      app.use(prefix, cacheMiddleware(cacheTime), checkCircuitBreaker(moduleName), require(routePath));
    } else {
      app.use(prefix, checkCircuitBreaker(moduleName), require(routePath));
    }
  } catch (e) {
    logger.error(`❌ Failed to load route [${prefix}]: ${e.message}`);

    // Bridge to Sentinel (Self-Healing Detection)
    try {
      const SentinelAlert = require('./modules/admin/Sentinel');
      SentinelAlert.create({
        type: 'error',
        source: 'system',
        title: 'Module Loading Failure',
        message: `Failed to load route [${prefix}]: ${e.message}`,
        data: { routePath, stack: e.stack },
        isRead: false
      }).catch(err => logger.error('Sentinel reporting failed: ' + err.message));
    } catch (sentinelError) {
      // Avoid crash if Sentinel itself is broken
    }
  }
};

// ─── High Performance Cache Middleware ────────────────────────────────────
const cacheMiddleware = (duration) => (req, res, next) => {
  if (process.env.NODE_ENV !== 'production' || req.method !== 'GET') return next();

  const key = `__express__${req.originalUrl || req.url}`;
  const cachedBody = apiCache.get(key);

  if (cachedBody) {
    res.set('X-Cache', 'HIT');
    return res.send(cachedBody);
  } else {
    res.sendResponse = res.send;
    res.send = (body) => {
      apiCache.set(key, body, duration);
      res.set('X-Cache', 'MISS');
      res.sendResponse(body);
    };
    next();
  }
};

// ─── Backward-compatibility redirect: /api/X → /api/v1/X ────────────────────
// This replaces all duplicate route mounts with a single redirect middleware.
app.use('/api', (req, res, next) => {
  // Skip if already versioned, or special paths
  if (req.path.startsWith('/v1') || req.path.startsWith('/health')) return next();
  // Skip webhooks/email that intentionally don't use versioning
  if (req.path.startsWith('/email')) return next();

  const newUrl = `/api/v1${req.path}${req.url.includes('?') ? '?' + req.url.split('?')[1] : ''}`;
  return res.redirect(301, newUrl);
});

const registerRoutes = () => {
  // ─── Webhooks (MUST be before other routes to handle raw body) ─────────────
  safeRoute(app, '/api/v1/health', './modules/core/health.routes');
  safeRoute(app, '/api/v1/webhooks', './routes/webhooks.routes');

  // Credentials (Secure - must be before other routes)
  safeRoute(app, '/api/v1/admin/credentials', './routes/credentials.routes');

  // Identity
  safeRoute(app, '/api/v1/users', './modules/identity/users.routes');
  safeRoute(app, '/api/v1/roles', './modules/identity/role.routes');
  safeRoute(app, '/api/v1/auth', './modules/identity/auth.routes');
  safeRoute(app, '/api/v1/auth/sessions', './modules/identity/session.routes');
  safeRoute(app, '/api/v1/wallet', './modules/identity/wallet.routes');
  safeRoute(app, '/api/v1/certificate', './modules/identity/certificate.routes');
  safeRoute(app, '/api/v1/verification', './modules/identity/verification.routes');

  // Learning
  safeRoute(app, '/api/v1/courses', './modules/learning/courses.routes');
  safeRoute(app, '/api/v1/course-categories', './modules/learning/courseCategories.routes');
  safeRoute(app, '/api/v1/exams', './modules/learning/exams.routes');
  safeRoute(app, '/api/v1/exam-categories', './modules/learning/examCategories.routes');
  safeRoute(app, '/api/v1/quizzes', './modules/learning/quizzes.routes');
  safeRoute(app, '/api/v1/quiz-categories', './modules/learning/quizCategories.routes');
  safeRoute(app, '/api/v1/questions', './modules/learning/questions.routes');
  safeRoute(app, '/api/v1/question-banks', './modules/learning/questionBanks.routes');
  safeRoute(app, '/api/v1/education/meetings', './modules/learning/meetings.routes');
  safeRoute(app, '/api/v1/lms', './modules/learning/lms.routes');
  safeRoute(app, '/api/v1/lms/assignments', './modules/learning/assignments.routes');
  safeRoute(app, '/api/v1/lms/assignment-submissions', './modules/learning/submissions.routes');
  safeRoute(app, '/api/v1/lms/progress-records', './modules/learning/progress.routes');

  // Marketplace
  safeRoute(app, '/api/v1/products', './modules/marketplace/products.routes');
  safeRoute(app, '/api/v1/marketplace/categories', './modules/marketplace/categories.routes');
  safeRoute(app, '/api/v1/marketplace/subcategories', './modules/marketplace/subcategories.routes');
  safeRoute(app, '/api/v1/orders', './modules/marketplace/orders.routes');
  safeRoute(app, '/api/v1/finance', './modules/marketplace/finance.routes');
  safeRoute(app, '/api/v1/payments', './modules/marketplace/payment.routes');
  safeRoute(app, '/api/v1/cart', './modules/marketplace/cart.routes');
  safeRoute(app, '/api/v1/marketplace/brands', './modules/marketplace/brands.routes');
  safeRoute(app, '/api/v1/marketplace/attributes', './modules/marketplace/attributes.routes');
  safeRoute(app, '/api/v1/coupons', './modules/marketplace/coupon.routes');
  safeRoute(app, '/api/v1/reviews', './modules/marketplace/review.routes');
  safeRoute(app, '/api/v1/hsn-codes', './modules/marketplace/hsn.routes');

  // Indian Ethos
  safeRoute(app, '/api/v1/astrology', './modules/entertainment/astrology.routes');
  safeRoute(app, '/api/v1/gaushalas', './modules/marketplace/gaushalas.routes');
  safeRoute(app, '/api/v1/cows', './modules/marketplace/cows.routes');
  safeRoute(app, '/api/v1/donations', './modules/marketplace/donations.routes');

  // Entertainment & Content
  safeRoute(app, '/api/v1/music', './modules/entertainment/music.routes');
  safeRoute(app, '/api/v1/podcasts', './modules/entertainment/podcasts.routes');
  safeRoute(app, '/api/v1/meditation', './modules/entertainment/meditation.routes');
  safeRoute(app, '/api/v1/banners', './modules/content/banners.routes', 600); // 10 min cache
  safeRoute(app, '/api/v1/news', './modules/content/news.routes', 300); // 5 min cache
  safeRoute(app, '/api/v1/content/knowledgebase', './modules/content/knowledgebase.routes');
  safeRoute(app, '/api/v1/media', './modules/content/media.routes');
  safeRoute(app, '/api/v1/pages', './routes/pages.routes');
  safeRoute(app, '/api/v1/contact', './modules/marketplace/contact.routes');
  safeRoute(app, '/api/v1/messages', './modules/communication/message.routes');

  // Communication
  safeRoute(app, '/api/v1/feedback', './modules/communication/feedback.routes');

  // Email Templates
  safeRoute(app, '/api/v1/email-templates', './modules/core/email-template.routes');

  // Email Unsubscribe (public — no auth required)
  safeRoute(app, '/api/email', './routes/email.routes');

  // System & Admin (single mount — no triple-mounting)
  safeRoute(app, '/api/v1/admin', './modules/admin/admin.routes');
  safeRoute(app, '/api/v1/admin/settings', './modules/admin/settings.routes');
  safeRoute(app, '/api/v1/settings', './modules/core/settings.routes');
  safeRoute(app, '/api/v1/notifications', './modules/notifications/notification.routes');

  // PWA & Mobile App Settings
  safeRoute(app, '/api/v1/pwa', './plugins/pwa-manager/routes');
  safeRoute(app, '/api/v1/mobile-app', './plugins/mobile-app/routes');

  // Entertainment categories & sub-resources
  safeRoute(app, '/api/v1/music-genres', './modules/entertainment/musicGenres.routes');
  safeRoute(app, '/api/v1/music-albums', './modules/entertainment/musicAlbums.routes');
  safeRoute(app, '/api/v1/music-moods', './modules/entertainment/musicMoods.routes');

  // Previously unregistered routes
  safeRoute(app, '/api/v1/analytics', './modules/core/analytics.routes');
  safeRoute(app, '/api/v1/vendors', './modules/marketplace/vendor.routes');
  safeRoute(app, '/api/v1/shipping', './modules/marketplace/shipping.routes');
  safeRoute(app, '/api/v1/meditation-categories', './modules/entertainment/meditationCategories.routes');
  safeRoute(app, '/api/v1/podcast-categories', './modules/entertainment/podcastCategories.routes');
  safeRoute(app, '/api/v1/podcast-series', './modules/entertainment/podcastSeries.routes');
  safeRoute(app, '/api/v1/news-categories', './modules/content/newsCategories.routes');
  safeRoute(app, '/api/v1/knowledgebase-categories', './modules/content/knowledgebaseCategories.routes');
  safeRoute(app, '/api/v1/community', './modules/content/community.routes');

  logger.info('✅ All routes registered (failed routes logged above).');
};

registerRoutes();

// ─── Frontend Static Files (Production) ─────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const clientBuildPath = path.join(__dirname, '../client-build');
  if (fs.existsSync(clientBuildPath)) {
    app.use(express.static(clientBuildPath));
    app.get('*', (req, res) => {
      // Allow /api and /uploads to bypass the catch-all so express.static/router can handle them
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return res.status(404).json({ success: false, message: `Not Found: ${req.method} ${req.path}` });
      }
      res.sendFile(path.resolve(clientBuildPath, 'index.html'));
    });
  }
}

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Application ───────────────────────────────────────────────────────
const startApp = async () => {
  await connectDB(); // Now has retry logic — won't exit immediately on failure

  // 🔴 BLOCKER 1 FIX — Auto-run migrations on startup
  const { execSync } = require('child_process');
  try {
    logger.info('🛠️  Checking database migrations...');
    // Use npx so it finds the local sequelize-cli
    execSync('npx sequelize-cli db:migrate', { 
      cwd: path.join(__dirname, '..'), 
      stdio: 'inherit' 
    });
    logger.info('✅ Database migrations verified/applied');
  } catch (e) {
    logger.error('⚠️  Migration check failed: ' + e.message);
    // Don't crash — tables may already exist or we may have no migrations
  }

  // Initialize Shipping Adapters from DB
  try {
    const ShippingManager = require('./shared/services/shipping/ShippingManager');
    const shippingManager = new ShippingManager();
    await shippingManager.initialize();
    logger.info('✅ Shipping adapters initialized from database settings');
  } catch (error) {
    logger.error('ShippingManager initialization failed:', error);
  }

  // Initialize Plugins System
  try {
    logger.info('Starting Plugin Manager Initialization...');
    const { sequelize } = require('./config/database');
    const pluginManager = new PluginManager(app, sequelize);
    app.set('pluginManager', pluginManager);

    // Initialize the plugins which collects their routes
    const pluginRoutes = await pluginManager.initialize();
    app.use('/api/v1', pluginRoutes);
    logger.info('PluginManager instance initialized and routes mounted.');
  } catch (err) {
    logger.error(`Plugin System Error: ${err.message}`);
  }

  // ─── Production DB Auto-Fix (Self-Healing) ────────────────────────────────
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, '../fix_production_db.js'))) {
    // Run fix script in background so we don't block server startup/health checks
    const { exec } = require('child_process');
    const fixScriptPath = path.join(__dirname, '../fix_production_db.js');
    logger.info(`🛠️  Starting DB fix script in background: ${fixScriptPath}`);

    exec(`node ${fixScriptPath}`, (err, stdout, stderr) => {
      if (err) {
        logger.error('❌ DB Auto-Fix background process failed: ' + err.message);
        return;
      }
      if (stderr) logger.warn('⚠️  DB Auto-Fix Stderr: ' + stderr);
      logger.info('✅ DB Auto-Fix Output: ' + stdout);
    });
  }

  // ─── News Demo Data Seeding ──────────────────────────────────────────────────
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, '../seed_news.js'))) {
    const { exec } = require('child_process');
    const seedScriptPath = path.join(__dirname, '../seed_news.js');
    logger.info(`🌱 Starting News seed script in background: ${seedScriptPath}`);

    exec(`node ${seedScriptPath}`, (err, stdout, stderr) => {
      if (err) {
        logger.error('❌ News Seed background process failed: ' + err.message);
        return;
      }
      if (stderr) logger.warn('⚠️  News Seed Stderr: ' + stderr);
      logger.info('✅ News Seed Output: ' + stdout);
    });
  }

  // ─── Knowledgebase Demo Data Seeding ──────────────────────────────────────────────────
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, '../seed_kb.js'))) {
    const { exec } = require('child_process');
    const seedKbScriptPath = path.join(__dirname, '../seed_kb.js');
    logger.info(`📚 Starting Knowledgebase seed script in background: ${seedKbScriptPath}`);

    exec(`node ${seedKbScriptPath}`, (err, stdout, stderr) => {
      if (err) {
        logger.error('❌ Knowledgebase Seed background process failed: ' + err.message);
        return;
      }
      if (stderr) logger.warn('⚠️  Knowledgebase Seed Stderr: ' + stderr);
      logger.info('✅ Knowledgebase Seed Output: ' + stdout);
    });
  }

  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
};

// Load credentials from database on startup
const credentialsLoader = require('./services/credentialsLoader');

startApp().then(async () => {
  // Load credentials from database (after server starts)
  await credentialsLoader.load();
  logger.info('✅ Credentials loaded from database');

  // 🔴 BLOCKER 2 FIX — Initialize PaymentManager after credentials load
  try {
    const paymentManager = require('./shared/services/payment/PaymentManager');
    await paymentManager.initialize();
    logger.info('✅ PaymentManager initialized with secure credentials');
  } catch (err) {
    logger.error('❌ PaymentManager initialization failed: ' + err.message);
  }
}).catch(err => {
  logger.error('CRITICAL startup failure: ' + err.message);
  // PM2 will restart us — don't hard-exit immediately, wait 5s so logs flush
  setTimeout(() => process.exit(1), 5000);
});

module.exports = app;