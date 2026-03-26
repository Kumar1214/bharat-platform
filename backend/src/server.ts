import express, { Request, Response, NextFunction } from 'express';
// import path from 'path';
import logger from './shared/config/logger';
import { connectDB } from './shared/config/database';
import { sanitizeData } from './shared/middleware/security';
import requestLogger from './shared/middleware/logger';
import errorHandler from './shared/middleware/errorHandler';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// Load env vars
dotenv.config();

// Initialize Express App
const app = express();

// Connect to database
const startServer = async () => {
  try {
    logger.info('Initializing DB Connection...');
    await connectDB();
    logger.info('Database connection initiated');
  } catch (err) {
    logger.error(`CRITICAL: Database connection failed: ${(err as Error).message}`);
    logger.error((err as Error).stack || '');
    process.exit(1);
  }
};

// Logger Middleware
app.use(requestLogger);

// Security Middleware
app.set('trust proxy', true); // Trust all proxies (needed for cPanel/Passenger)
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(sanitizeData());

// Rate Limiting (Security) - Reduced from 5000 to reasonable limit
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 1000 : 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again after 15 minutes',
  skip: (req) => {
    // Skip rate limiting for certain paths or conditions if needed
    return req.path.startsWith('/api/health');
  }
});
// Apply to all API routes
app.use('/api', limiter);

// Initialize Cron Jobs
try {
  const startNewsCron = require('./shared/services/cron');
  startNewsCron();

  // Start Sentinel (Auto-Monitoring)
  const SentinelSystem = require('./services/system/SentinelSystem');
  SentinelSystem.init();
} catch (cronErr) {
  logger.error(`Cron Job Init Warning: ${(cronErr as Error).message}`);
}

// CORS setup
const clientUrl = process.env.CLIENT_URL || '*';
const allowedOrigins = clientUrl.includes(',')
  ? clientUrl.split(',').map(url => url.trim())
  : [clientUrl.trim()];

// Configuration: Allowed CORS Origins
// We explicitly list production URLs and localhost for development.
const validOrigins = [
  ...allowedOrigins,
  'https://bharatworld.org',
  'https://www.bharatworld.org',
  'https://api.bharatworld.org',
  // Localhost for development
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:5001'
];
// Remove duplicates
const uniqueOrigins = [...new Set(validOrigins)];

logger.info(`Allowed Origins (Fixed): ${JSON.stringify(uniqueOrigins)}`);

app.use(cors({
  origin: uniqueOrigins,
  credentials: true
}));

// Routes
app.use('/api/shipping', require('./modules/marketplace/shipping.routes'));
app.use('/api/messages', require('./modules/communication/message.routes'));

app.use((req: Request, _res: Response, next: NextFunction) => {
  req.setTimeout(20000);
  next();
});

app.get('/', (_req: Request, res: Response) => res.send('API is running...'));

// DB Health
app.get('/api/health/db', async (_req: Request, res: Response) => {
  try {
    const { sequelize } = require('./shared/config/database');
    await sequelize.authenticate();
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ error: (error as Error).message });
  }
});

// Serve static files
const uploadPath = process.env.FILE_UPLOAD_PATH || './uploads';
try {
  app.use('/uploads', express.static(uploadPath));
  if (uploadPath !== './public/uploads') {
    app.use('/uploads', express.static('./public/uploads'));
  }
  if (uploadPath !== './uploads') {
    app.use('/uploads', express.static('./uploads'));
  }
} catch (staticErr) {
  logger.warn(`Static file serving warning: ${(staticErr as Error).message}`);
}

// Serve public directory
app.use(express.static('public'));

// Load Routes
// Load Routes with Feature Flags
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const moduleConfig = require('./shared/config/moduleConfig');

  // CORE (Always Enabled)
  app.use('/api/users', require('./modules/identity/users.routes'));
  app.use('/api/roles', require('./modules/identity/role.routes'));
  app.use('/api/v1/auth', require('./modules/identity/auth.routes'));
  app.use('/api/v1/wallet', require('./modules/identity/wallet.routes'));
  app.use('/api/v1/certificate', require('./modules/identity/certificate.routes'));
  app.use('/api/verification', require('./modules/identity/verification.routes'));
  app.use('/api/admin', require('./modules/admin/admin.routes'));
  app.use('/api/notifications', require('./modules/notifications/notification.routes'));
  app.use('/api/settings', require('./modules/core/settings.routes'));
  app.use('/api/health', require('./modules/core/health.routes'));
  app.use('/api/v1/search', require('./modules/core/search.routes'));
  app.use('/api/ai', require('./modules/core/ai.routes'));
  app.use('/api/analytics', require('./modules/core/analytics.routes'));
  app.use('/api/v1/email-templates', require('./modules/core/email-template.routes'));
  app.use('/api/communication/feedback', require('./modules/communication/feedback.routes'));
  app.use('/api/feedback', require('./modules/communication/feedback.routes')); // Legacy alias
  app.use('/api/storage', require('./modules/content/storage.routes'));
  app.use('/api/media', require('./modules/content/media.routes'));

  // 1. LEARNING MODULE
  if (moduleConfig.modules.learning?.enabled) {
    app.use('/api/courses', require('./modules/learning/courses.routes'));
    app.use('/api/exams', require('./modules/learning/exams.routes'));
    app.use('/api/quizzes', require('./modules/learning/quizzes.routes'));
    app.use('/api/questions', require('./modules/learning/questions.routes'));
    app.use('/api/question-banks', require('./modules/learning/questionBanks.routes'));
    app.use('/api/course-categories', require('./modules/learning/courseCategories.routes'));
    app.use('/api/exam-categories', require('./modules/learning/examCategories.routes'));
    app.use('/api/quiz-categories', require('./modules/learning/quizCategories.routes'));
    app.use('/api/education/meetings', require('./modules/learning/meetings.routes'));
  }

  // 2. MARKETPLACE MODULE (E-commerce)
  if (moduleConfig.modules.marketplace?.enabled) {
    app.use('/api/products', require('./modules/marketplace/products.routes'));
    app.use('/api/marketplace/categories', require('./modules/marketplace/categories.routes'));
    app.use('/api/orders', require('./modules/marketplace/orders.routes'));
    app.use('/api/finance', require('./modules/marketplace/finance.routes'));
    app.use('/api/cart', require('./modules/marketplace/cart.routes'));
    app.use('/api/coupons', require('./modules/marketplace/coupon.routes'));
    app.use('/api/reviews', require('./modules/marketplace/review.routes'));
    app.use('/api/shipping', require('./modules/marketplace/shipping.routes')); // Moved
  }

  // 3. INDIAN ETHOS (Astrology & Gaushala)
  if (moduleConfig.modules.astrology?.enabled) {
    app.use('/api/astrology', require('./modules/entertainment/astrology.routes'));
  }

  if (moduleConfig.modules.gaushala?.enabled) {
    app.use('/api/gaushalas', require('./modules/marketplace/gaushalas.routes'));
    app.use('/api/cows', require('./modules/marketplace/cows.routes'));
    app.use('/api/donations', require('./modules/marketplace/donations.routes'));
  }

  // 4. ENTERTAINMENT
  if (moduleConfig.modules.entertainment?.enabled) {
    app.use('/api/music', require('./modules/entertainment/music.routes'));
    app.use('/api/podcasts', require('./modules/entertainment/podcasts.routes'));
    app.use('/api/meditation', require('./modules/entertainment/meditation.routes'));
    app.use('/api/entertainment', require('./modules/entertainment/entertainment.routes'));

    // Helpers
    app.use('/api/music-genres', require('./modules/entertainment/musicGenres.routes'));
    app.use('/api/music-albums', require('./modules/entertainment/musicAlbums.routes'));
    app.use('/api/music-moods', require('./modules/entertainment/musicMoods.routes'));
    app.use('/api/podcast-categories', require('./modules/entertainment/podcastCategories.routes'));
    app.use('/api/podcast-series', require('./modules/entertainment/podcastSeries.routes'));
    app.use('/api/meditation-categories', require('./modules/entertainment/meditationCategories.routes'));
  }

  // 5. CONTENT
  if (moduleConfig.modules.content?.enabled) {
    app.use('/api/community', require('./modules/content/community.routes'));
    app.use('/api/pages', require('./modules/content/pages.routes'));
    app.use('/api/banners', require('./modules/content/banners.routes'));
    app.use('/api/news', require('./modules/content/news.routes'));
    app.use('/api/v1/content/knowledgebase', require('./modules/content/knowledgebase.routes'));
    app.use('/api/news-categories', require('./modules/content/newsCategories.routes'));
    app.use('/api/knowledgebase-categories', require('./modules/content/knowledgebaseCategories.routes'));
  }

  // Misc
  app.use('/api/contact', require('./modules/marketplace/contact.routes'));
  app.use('/api/messages', require('./modules/communication/message.routes'));

  logger.info('Routes loaded successfully (Feature Flags Applied)');
} catch (err) {
  logger.error(`CRITICAL: Error loading routes: ${(err as Error).message}`);
  logger.error((err as Error).stack || '');
}

// Plugin Placeholder Router
const pluginRouter = express.Router();
app.use('/api', pluginRouter);

app.use((_req: Request, res: Response) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

const initApp = async () => {
  await startServer();

  // Initialize Plugins (Async)
  try {
    logger.info('Starting Plugin Manager Initialization...');
    const PluginManager = require('./shared/services/PluginManager');
    const { sequelize } = require('./shared/config/database');
    const pluginManager = new PluginManager(app, sequelize);
    logger.info('PluginManager instance created.');

    // System endpoint: List all plugins
    pluginRouter.get('/system/plugins', (_req: Request, res: Response) => {
      logger.info('GET /system/plugins called');
      try {
        res.json({ success: true, data: pluginManager.getAllPlugins() });
      } catch (e) {
        res.status(500).json({ success: false, message: (e as Error).message });
      }
    });
    logger.info('Registered GET /system/plugins');

    // System endpoint: Toggle plugin
    pluginRouter.put('/system/plugins/:slug/toggle', async (req: Request, res: Response) => {
      try {
        const { active } = req.body;
        const plugin = await pluginManager.togglePlugin(req.params.slug, active);
        res.json({ success: true, data: plugin });
      } catch (err) {
        res.status(500).json({ success: false, message: (err as Error).message });
      }
    });
    logger.info('Registered PUT /system/plugins/:slug/toggle');

    const pluginRoutes = await pluginManager.initialize();

    // Mount routes dynamically
    pluginRouter.use(pluginRoutes);
    logger.info('Plugin Routes Mounted Successfully to Placeholder.');

  } catch (err) {
    logger.error(`Plugin System Error: ${(err as Error).message}`);
    logger.error((err as Error).stack);
  }

  // Initialize Notification Service on Startup
  try {
    const notificationService = require('./modules/notifications/NotificationService');
    // Notify admins that the "Autonomous AI" backend is online
    await notificationService.notifyAdmins(
      'System Online',
      'Bharat AI Backend (Autonomous v1) has started successfully.',
      'success'
    );
    logger.info('Startup notification sent to admins.');
  } catch (noteErr) {
    logger.error(`Notification Init Error: ${(noteErr as Error).message}`);
  }

  const PORT = parseInt(process.env.PORT || '5001', 10);
  logger.info(`Attempting to listen on port ${PORT}...`);

  app.listen(PORT, '0.0.0.0', () => {
    logger.info(`Server listening on port ${PORT}. Ready to accept connections.`);
  });
};

initApp();

process.on('unhandledRejection', (err: Error) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  logger.error(err.stack);
  // Do not crash, but log
});

process.on('uncaughtException', (err: Error) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  logger.error(err.stack);
  // Optional: process.exit(1) if necessary, but request was to keep it alive if possible or self-heal
});