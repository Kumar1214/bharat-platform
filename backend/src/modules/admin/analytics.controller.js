const { sequelize } = require('../../shared/config/database');
const { User, Course, Product, Order, Review } = sequelize.models;
const { Op } = require('sequelize');

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getAdminAnalytics = async (req, res) => {
  try {
    // Get counts for all entities
    const [
      userCount,
      courseCount,
      productCount,
      orderCount,
      reviewCount,
      revenue,
      recentOrders,
      recentUsers
    ] = await Promise.all([
      User ? User.count().catch(() => 0) : 0,
      Course ? Course.count().catch(() => 0) : 0,
      Product ? Product.count().catch(() => 0) : 0,
      Order ? Order.count().catch(() => 0) : 0,
      Review ? Review.count().catch(() => 0) : 0,
      Order ? Order.sum('totalPrice').catch(() => 0) : 0,
      Order ? Order.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
      }).catch(() => []) : [],
      User ? User.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'name', 'email', 'role', 'createdAt']
      }).catch(() => []) : []
    ]);

    // Calculate monthly growth
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      newUserCount,
      newOrderCount,
      monthlyRevenue
    ] = await Promise.all([
      User ? User.count({
        where: { createdAt: { [Op.gt]: thirtyDaysAgo } }
      }).catch(() => 0) : 0,
      Order ? Order.count({
        where: { createdAt: { [Op.gt]: thirtyDaysAgo } }
      }).catch(() => 0) : 0,
      Order ? Order.sum('totalPrice', {
        where: { createdAt: { [Op.gt]: thirtyDaysAgo } }
      }).catch(() => 0) : 0
    ]);

    res.status(200).json({
      success: true,
      data: {
        totals: {
          users: userCount,
          courses: courseCount,
          products: productCount,
          orders: orderCount,
          reviews: reviewCount,
          revenue: revenue || 0
        },
        monthly: {
          newUsers: newUserCount,
          newOrders: newOrderCount,
          revenue: monthlyRevenue || 0
        },
        recent: {
          orders: recentOrders,
          users: recentUsers
        }
      }
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get specific module analytics
// @route   GET /api/admin/analytics/:module
// @access  Private (Admin)
exports.getModuleAnalytics = async (req, res) => {
  try {
    const { module } = req.params;
    
    let model;
    switch(module.toLowerCase()) {
      case 'users':
        model = User;
        break;
      case 'courses':
        model = Course;
        break;
      case 'products':
        model = Product;
        break;
      case 'orders':
        model = Order;
        break;
      case 'reviews':
        model = Review;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid module'
        });
    }

    if (!model) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    const count = await model.count().catch(() => 0);
    
    res.status(200).json({
      success: true,
      data: {
        module,
        count
      }
    });
  } catch (error) {
    console.error(`Admin ${req.params.module} analytics error:`, error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};