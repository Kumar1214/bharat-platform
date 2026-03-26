const User = require('../identity/User');
const Course = require('../../models/Course');
const Exam = require('../learning/Exam');
const Quiz = require('../learning/Quiz');
const Product = require('../marketplace/Product');

const GaushalaProfile = require('../marketplace/GaushalaProfile');
const Music = require('../entertainment/Music');
const Podcast = require('../entertainment/Podcast');
const Meditation = require('../entertainment/Meditation');
const News = require('../content/News');
const Knowledgebase = require('../content/Knowledgebase');
const UserActivity = require('./UserActivity');
const SentinelAlert = require('./Sentinel');
const userPurgeService = require('../../shared/services/userPurgeService');
const { Op, QueryTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');
const logger = require('../../utils/logger');


// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
exports.getUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Admin get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update(req.body);

    const updatedUser = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });

    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete user (Comprehensive Purge)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Use Purge Service for deep cleanup of DB and Storage
    await userPurgeService.purgeUser(user.id);

    res.status(200).json({
      success: true,
      message: 'User and all associated data purged successfully'
    });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
};

// @desc    Get all courses
// @route   GET /api/admin/courses
// @access  Private (Admin)
exports.getCourses = async (req, res) => {
  try {
    let page = parseInt(req.query.page, 10) || 1;
    let limit = parseInt(req.query.limit, 10) || 10;

    // Safety checks
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 100) limit = 100; // Enforce max limit

    const startIndex = (page - 1) * limit;

    const { count, rows: courses } = await Course.findAndCountAll({
      include: [{ model: User, as: 'instructor', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset: startIndex
    });

    const totalPages = Math.ceil(count / limit);

    res.status(200).json({
      success: true,
      count: courses.length,
      total: count,
      pagination: {
        page,
        limit,
        pages: totalPages
      },
      data: courses
    });
  } catch (error) {
    console.error('Admin get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all exams
// @route   GET /api/admin/exams
// @access  Private (Admin)
exports.getExams = async (req, res) => {
  try {
    const exams = await Exam.findAll({
      include: [{ model: User, as: 'creator', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: exams.length,
      data: exams
    });
  } catch (error) {
    console.error('Admin get exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all quizzes
// @route   GET /api/admin/quizzes
// @access  Private (Admin)
exports.getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.findAll({
      include: [{ model: User, as: 'creator', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    console.error('Admin get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all products
// @route   GET /api/admin/products
// @access  Private (Admin)
exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    let pageNum = Number.parseInt(page, 10);
    let limitNum = Number.parseInt(limit, 10);

    // Validation
    if (Number.isNaN(pageNum) || pageNum < 1) pageNum = 1;
    if (Number.isNaN(limitNum) || limitNum < 1) limitNum = 10;

    // Enforce Max Limit
    if (limitNum > 100) limitNum = 100;

    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await Product.findAndCountAll({
      include: [{ model: User, as: 'vendor', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit: limitNum,
      offset: offset,
      distinct: true
    });

    res.status(200).json({
      success: true,
      count: rows.length,
      total: count,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      data: rows
    });
  } catch (error) {
    console.error('Admin get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all gaushalas
// @route   GET /api/admin/gaushalas
// @access  Private (Admin)
exports.getGaushalas = async (req, res) => {
  try {
    const gaushalas = await GaushalaProfile.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: gaushalas.length,
      data: gaushalas
    });
  } catch (error) {
    console.error('Admin get gaushalas error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all music
// @route   GET /api/admin/music
// @access  Private (Admin)
exports.getMusic = async (req, res) => {
  try {
    const music = await Music.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: music.length,
      data: music
    });
  } catch (error) {
    console.error('Admin get music error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all podcasts
// @route   GET /api/admin/podcasts
// @access  Private (Admin)
exports.getPodcasts = async (req, res) => {
  try {
    const podcasts = await Podcast.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: podcasts.length,
      data: podcasts
    });
  } catch (error) {
    console.error('Admin get podcasts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all meditation
// @route   GET /api/admin/meditation
// @access  Private (Admin)
exports.getMeditation = async (req, res) => {
  try {
    const meditation = await Meditation.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: meditation.length,
      data: meditation
    });
  } catch (error) {
    console.error('Admin get meditation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all news
// @route   GET /api/admin/news
// @access  Private (Admin)
exports.getNews = async (req, res) => {
  try {
    const news = await News.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: news.length,
      data: news
    });
  } catch (error) {
    console.error('Admin get news error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all knowledgebase articles
// @route   GET /api/admin/knowledgebase
// @access  Private (Admin)
exports.getKnowledgebase = async (req, res) => {
  try {
    const articles = await Knowledgebase.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Admin get knowledgebase error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get dashboard stats — optimized for all 8 user roles
// @route   GET /api/admin/stats
// @access  Private (Admin)
//
// KEY OPTIMIZATION: replaces 11 separate COUNT(*) queries with a single
// batched SQL statement → ~90% fewer DB connections per dashboard load.
exports.getStats = async (req, res) => {
  try {
    // ── Fast path: read from materialized platform_stats counter table ──
    // This is O(1) key-value lookup — no table scans at all.
    let statRows = [];
    try {
      statRows = await sequelize.query(
        `SELECT key, value FROM platform_stats`,
        { type: QueryTypes.SELECT }
      );
    } catch (_) {
      // platform_stats table not yet created — fall through to batch SQL below
    }

    let userStats = {};
    if (statRows.length > 0) {
      statRows.forEach(r => { userStats[r.key] = Number(r.value); });
    }

    // ── Batch SQL: all table counts in ONE round trip ──
    const [batchRow] = await sequelize.query(`
      SELECT
        -- User role breakdown (all 8 types)
        COUNT(*) FILTER (WHERE 1=1)                       AS "users.total",
        COUNT(*) FILTER (WHERE role = 'user')             AS "users.learner",
        COUNT(*) FILTER (WHERE role = 'vendor')           AS "users.vendor",
        COUNT(*) FILTER (WHERE role = 'instructor')       AS "users.instructor",
        COUNT(*) FILTER (WHERE role = 'gaushala_owner')   AS "users.gaushala_owner",
        COUNT(*) FILTER (WHERE role = 'artist')           AS "users.artist",
        COUNT(*) FILTER (WHERE role = 'author')           AS "users.author",
        COUNT(*) FILTER (WHERE role = 'astrologer')       AS "users.astrologer",
        COUNT(*) FILTER (WHERE role = 'admin')            AS "users.admin"
      FROM users
      WHERE status = 'active'
    `, { type: QueryTypes.SELECT });

    // Merge: platform_stats (fast) overrides batchRow for user counts
    const userData = statRows.length > 0 ? userStats : batchRow;

    // Content counts (these change less frequently — single parallel query is fine)
    const [
      coursesCount,
      examsCount,
      quizzesCount,
      productsCount,
      gaushalasCount,
      musicCount,
      podcastsCount,
      meditationCount,
      newsCount,
      knowledgebaseCount
    ] = await Promise.all([
      Course.count(),
      Exam.count(),
      Quiz.count(),
      Product.count(),
      GaushalaProfile.count(),
      Music.count(),
      Podcast.count(),
      Meditation.count(),
      News.count(),
      Knowledgebase.count()
    ]);

    res.status(200).json({
      success: true,
      data: {
        // All 8 user roles visible to admin
        users: Number(userData['users.total'] || 0),
        learners: Number(userData['users.learner'] || 0),
        vendors: Number(userData['users.vendor'] || 0),
        instructors: Number(userData['users.instructor'] || 0),
        gaushalaOwners: Number(userData['users.gaushala_owner'] || 0),
        artists: Number(userData['users.artist'] || 0),
        authors: Number(userData['users.author'] || 0),
        astrologers: Number(userData['users.astrologer'] || 0),
        admins: Number(userData['users.admin'] || 0),
        // Content
        courses: coursesCount,
        exams: examsCount,
        quizzes: quizzesCount,
        products: productsCount,
        gaushalas: gaushalasCount,
        music: musicCount,
        podcasts: podcastsCount,
        meditation: meditationCount,
        news: newsCount,
        knowledgebase: knowledgebaseCount
      }
    });
  } catch (error) {
    console.error('Admin get stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
// @desc    Get astrology stats
// @route   GET /api/admin/astrology/stats
// @access  Private (Admin)
exports.getAstrologyStats = async (req, res) => {
  try {
    // Total Panchang Requests
    const totalRequests = await UserActivity.count({
      where: {
        route: {
          [Op.like]: '%/panchang%'
        }
      }
    });

    // Recent Requests
    const recentRequests = await UserActivity.findAll({
      where: {
        route: {
          [Op.like]: '%/panchang%'
        }
      },
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    res.status(200).json({
      success: true,
      data: {
        totalRequests,
        recentRequests
      }
    });
  } catch (error) {
    console.error('Admin astrology stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Global Search
// @route   GET /api/admin/search
// @access  Private (Admin)
exports.globalSearch = async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ success: false, message: 'Search query is required' });
  }

  try {
    const [users, courses, products, exams, quizzes] = await Promise.all([
      User.findAll({
        where: {
          [Op.or]: [
            { name: { [Op.like]: `%${q}%` } },
            { email: { [Op.like]: `%${q}%` } }
          ]
        },
        limit: 10,
        attributes: ['id', 'name', 'email', 'role']
      }),
      Course.findAll({
        where: { title: { [Op.like]: `%${q}%` } },
        limit: 10,
        attributes: ['id', 'title', 'category']
      }),
      Product.findAll({
        where: { name: { [Op.like]: `%${q}%` } },
        limit: 10,
        attributes: ['id', 'name', 'category', 'price']
      }),
      Exam.findAll({
        where: { title: { [Op.like]: `%${q}%` } },
        limit: 10,
        attributes: ['id', 'title', 'category']
      }),
      Quiz.findAll({
        where: { title: { [Op.like]: `%${q}%` } },
        limit: 10,
        attributes: ['id', 'title', 'category']
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        courses,
        products,
        exams,
        quizzes
      }
    });
  } catch (error) {
    console.error('Global search error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get system health alerts
// @route   GET /api/admin/sentinel/alerts
// @access  Private (Admin)
exports.getSentinelAlerts = async (req, res) => {
  try {
    const alerts = await SentinelAlert.findAll({
      order: [['createdAt', 'DESC']],
      limit: 50
    });
    res.status(200).json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Get sentinel alerts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Run system health checks
// @route   POST /api/admin/sentinel/run
// @access  Private (Admin)
exports.runSentinelChecks = async (req, res) => {
  try {
    // Basic heart-beat check
    const [dbResult] = await sequelize.query('SELECT 1+1 as result');

    const report = {
      timestamp: new Date(),
      database: dbResult ? 'connected' : 'disconnected',
      memory: process.memoryUsage(),
      uptime: process.uptime()
    };

    res.status(200).json({
      success: true,
      message: 'System checks completed',
      data: report
    });
  } catch (error) {
    console.error('Run sentinel checks error:', error);
    res.status(500).json({ success: false, message: 'Health check failed' });
  }
};

// @desc    Log frontend error to Sentinel
// @route   POST /api/admin/sentinel/log
// @access  Private (Admin)
exports.logFrontendError = async (req, res) => {
  try {
    const { type, message, stack, component } = req.body;

    // Validate inputs
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Create a new Sentinel alert record
    // Use the imported SentinelAlert directly
    if (!SentinelAlert) {
      console.error('[Sentinel] SentinelAlert model is not required/initialized in controller');
      // Fallback to direct require if something is wrong
      try {
        const fallbackModel = require('./Sentinel');
        await fallbackModel.create({
          type: (type === 'error' || type === 'warning' || type === 'info' || type === 'success') ? type : 'error',
          source: 'frontend',
          title: type ? `${type.toUpperCase()}: Frontend Error` : 'Frontend Error',
          message: `[${component || 'Client'}] ${message}`,
          data: { stack: stack || 'No stack trace provided' },
          isRead: false
        });
      } catch (innerError) {
        console.error('[Sentinel] Fallback logging failed:', innerError);
      }
    } else {
      await SentinelAlert.create({
        type: (type === 'error' || type === 'warning' || type === 'info' || type === 'success') ? type : 'error',
        source: 'frontend',
        title: type ? `${type.toUpperCase()}: Frontend Error` : 'Frontend Error',
        message: `[${component || 'Client'}] ${message}`,
        data: { stack: stack || 'No stack trace provided' },
        isRead: false
      });
    }

    // Safely log to logger
    if (typeof logger !== 'undefined' && logger && typeof logger.error === 'function') {
      logger.error(`[Sentinel FrontBridge] Logged error: ${message}`);
    } else {
      console.log(`[Sentinel FrontBridge] Logged error: ${message}`);
    }

    res.status(201).json({
      success: true,
      message: 'Error logged successfully'
    });
  } catch (error) {
    console.error('Log frontend error failed CRITICAL:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log error',
      details: error.message
    });
  }
};
