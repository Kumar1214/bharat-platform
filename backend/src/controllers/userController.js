const User = require('../models/User');
const Course = require('../models/Course');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const CourseProgress = require('../models/CourseProgress');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { generateTokens, setAuthCookies } = require('../middleware/auth');
const logger = require('../utils/logger');
const { Op } = require('sequelize');
const sendEmail = require('../utils/sendEmail');

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone,
      role: role || 'student'
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.role);

    // Set cookies
    setAuthCookies(res, accessToken, refreshToken);

    res.status(201).json({
      success: true,
      token: accessToken,
      data: {
        id: user.id,
        uuid: user.uuid,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    logger.error(`Error registering user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email and password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is not active'
      });
    }

    // Update last login
    await user.update({
      lastLoginAt: new Date(),
      lastLoginIp: req.ip
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.role);

    // Set cookies
    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      token: accessToken,
      data: {
        id: user.id,
        uuid: user.uuid,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isSubscribed: user.isSubscribed,
        walletBalance: user.walletBalance,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    logger.error(`Error logging in user: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error(`Error getting user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user profile'
    });
  }
};

// @desc    Update user details
// @route   PUT /api/v1/auth/update
// @access  Private
exports.updateDetails = async (req, res, next) => {
  try {
    const fieldsToUpdate = {};

    if (req.body.firstName) fieldsToUpdate.firstName = req.body.firstName;
    if (req.body.lastName) fieldsToUpdate.lastName = req.body.lastName;
    if (req.body.email) fieldsToUpdate.email = req.body.email;
    if (req.body.phone) fieldsToUpdate.phone = req.body.phone;
    if (req.body.bio) fieldsToUpdate.bio = req.body.bio;
    if (req.body.timezone) fieldsToUpdate.timezone = req.body.timezone;
    if (req.body.language) fieldsToUpdate.language = req.body.language;

    const user = await User.update(fieldsToUpdate, {
      where: { id: req.user.id },
      returning: true
    });

    res.status(200).json({
      success: true,
      data: user[1][0]
    });
  } catch (error) {
    logger.error(`Error updating user details: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user details'
    });
  }
};

// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user from database
    const user = await User.findByPk(req.user.id);

    // Check current password
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await user.update({ password: hashedPassword });

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    logger.error(`Error updating password: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating password'
    });
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ where: { email: req.body.email } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    try {
      // Create reset URL
      const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/resetpassword/${resetToken}`;

      const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

      try {
        await sendEmail({
          email: user.email,
          subject: 'Password Reset Token',
          message
        });

        res.status(200).json({
          success: true,
          message: 'Email sent'
        });
      } catch (err) {
        console.error(err);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save({ validateBeforeSave: false });

        return res.status(500).json({
          success: false,
          message: 'Email could not be sent'
        });
      }
    } catch (err) {
      logger.error(`Error sending reset email: ${err.message}`);

      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      });
    }
  } catch (error) {
    logger.error(`Error in forgot password: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while processing forgot password request'
    });
  }
};

// @desc    Reset password
// @route   PUT /api/v1/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      where: {
        resetPasswordToken,
        resetPasswordExpire: { [Op.gt]: Date.now() }
      }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid token'
      });
    }

    // Set new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    const { accessToken, refreshToken } = generateTokens(user.id, user.role);
    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      token: accessToken
    });
  } catch (error) {
    logger.error(`Error resetting password: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while resetting password'
    });
  }
};

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
exports.getUserProfile = async (req, res, next) => {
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
    logger.error(`Error getting user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user profile'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
exports.updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is updating their own profile or is admin
    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    const fieldsToUpdate = {};

    if (req.body.firstName) fieldsToUpdate.firstName = req.body.firstName;
    if (req.body.lastName) fieldsToUpdate.lastName = req.body.lastName;
    if (req.body.email) fieldsToUpdate.email = req.body.email;
    if (req.body.phone) fieldsToUpdate.phone = req.body.phone;
    if (req.body.bio) fieldsToUpdate.bio = req.body.bio;
    if (req.body.avatar) fieldsToUpdate.avatar = req.body.avatar;
    if (req.body.role && req.user.role === 'admin') fieldsToUpdate.role = req.body.role;
    if (req.body.status && req.user.role === 'admin') fieldsToUpdate.status = req.body.status;

    const updatedUser = await user.update(fieldsToUpdate);

    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    logger.error(`Error updating user profile: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user profile'
    });
  }
};

// @desc    Get user dashboard stats
// @route   GET /api/users/:id/stats
// @access  Private
exports.getUserStats = async (req, res, next) => {
  try {
    const userId = req.params.id || req.user.id;

    // Check if user is requesting their own stats or is admin
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these stats'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get stats based on user role
    let stats = {};

    if (user.role === 'instructor') {
      // Instructor stats
      const courses = await Course.count({ where: { instructorId: userId } });
      const students = await Course.sum('enrolledStudents', { where: { instructorId: userId } });
      const revenue = await Order.sum('totalAmount', {
        include: [{
          model: OrderItem,
          where: { courseId: { [Op.col]: 'Courses.id' } }
        }],
        where: { paymentStatus: 'completed' }
      });

      stats = {
        totalCourses: courses || 0,
        totalStudents: students || 0,
        totalRevenue: revenue || 0
      };
    } else if (user.role === 'vendor') {
      // Vendor stats
      const products = await Product.count({ where: { vendorId: userId } });
      const orders = await Order.count({
        include: [{
          model: OrderItem,
          where: { productId: { [Op.col]: 'Products.id' } }
        }]
      });
      const revenue = await Order.sum('totalAmount', {
        include: [{
          model: OrderItem,
          where: { productId: { [Op.col]: 'Products.id' } }
        }],
        where: { paymentStatus: 'completed' }
      });

      stats = {
        totalProducts: products || 0,
        totalOrders: orders || 0,
        totalRevenue: revenue || 0
      };
    } else {
      // Student/customer stats
      const enrolledCourses = await CourseProgress.count({ where: { userId } });
      const purchasedProducts = await OrderItem.count({ where: { userId } });
      const reviews = await Review.count({ where: { userId } });
      const wishlistItems = await Wishlist.count({ where: { userId } });

      stats = {
        enrolledCourses: enrolledCourses || 0,
        purchasedProducts: purchasedProducts || 0,
        reviews: reviews || 0,
        wishlistItems: wishlistItems || 0
      };
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role
        },
        stats
      }
    });
  } catch (error) {
    logger.error(`Error getting user stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user stats'
    });
  }
};