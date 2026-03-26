const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const Course = require('../models/Course');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const logger = require('../utils/logger');
const { Op } = require('sequelize');
const eventBus = require('../utils/EventBus');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
exports.getOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      status,
      paymentStatus,
      userId,
      dateFrom,
      dateTo
    } = req.query;

    // Build query object
    const query = {};

    if (status) {
      query.orderStatus = status;
    }

    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    if (userId) {
      query.userId = userId;
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt[Op.gte] = new Date(dateFrom);
      if (dateTo) query.createdAt[Op.lte] = new Date(dateTo);
    }

    // Calculate pagination
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    // Determine sort order
    const sortArray = [];
    if (sort) {
      const sortDirection = sort.startsWith('-') ? 'DESC' : 'ASC';
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      sortArray.push([sortField, sortDirection]);
    }

    // Find orders with associations
    const orders = await Order.findAndCountAll({
      where: query,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'slug', 'price']
            },
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'title', 'slug', 'price']
            }
          ]
        }
      ],
      limit: parseInt(limit, 10),
      offset,
      order: sortArray
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(orders.count / parseInt(limit, 10));
    const hasNextPage = parseInt(page, 10) < totalPages;
    const hasPrevPage = parseInt(page, 10) > 1;

    res.status(200).json({
      success: true,
      count: orders.rows.length,
      total: orders.count,
      page: parseInt(page, 10),
      totalPages,
      hasNextPage,
      hasPrevPage,
      data: orders.rows
    });
  } catch (error) {
    logger.error(`Error getting orders: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'slug', 'price', 'sku']
            },
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'title', 'slug', 'price']
            }
          ]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is owner or admin
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error(`Error getting order: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, billingAddress, paymentMethod, couponCode } = req.body;

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    // Calculate totals
    let subtotal = 0;
    let taxAmount = 0;
    let discountAmount = 0;

    // Process items
    const processedItems = [];
    for (const item of items) {
      let productOrCourse = null;
      let unitPrice = 0;

      if (item.productId) {
        productOrCourse = await Product.findByPk(item.productId);
        if (!productOrCourse) {
          return res.status(400).json({
            success: false,
            message: `Product with ID ${item.productId} not found`
          });
        }
        unitPrice = parseFloat(productOrCourse.salePrice || productOrCourse.price);
      } else if (item.courseId) {
        productOrCourse = await Course.findByPk(item.courseId);
        if (!productOrCourse) {
          return res.status(400).json({
            success: false,
            message: `Course with ID ${item.courseId} not found`
          });
        }
        unitPrice = parseFloat(productOrCourse.discountPrice || productOrCourse.price);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Each item must have either productId or courseId'
        });
      }

      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      processedItems.push({
        productId: item.productId || null,
        courseId: item.courseId || null,
        name: productOrCourse.title || productOrCourse.name,
        sku: productOrCourse.sku || null,
        type: item.productId ? 'product' : 'course',
        quantity: item.quantity,
        unitPrice,
        totalPrice: itemTotal,
        taxAmount: 0, // Will calculate later based on location
        discountAmount: 0
      });
    }

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        where: {
          code: couponCode.toUpperCase(),
          status: 'active',
          startDate: { [Op.lte]: new Date() },
          endDate: { [Op.gte]: new Date() }
        }
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired coupon code'
        });
      }

      // Check usage limits
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({
          success: false,
          message: 'Coupon usage limit reached'
        });
      }

      if (coupon.usageLimitPerUser) {
        // Check if user has exceeded usage limit
        // This would require checking previous orders by this user with this coupon
      }

      // Calculate discount
      if (coupon.type === 'percent') {
        discountAmount = (subtotal * parseFloat(coupon.amount)) / 100;
      } else if (coupon.type === 'fixed_cart') {
        discountAmount = parseFloat(coupon.amount);
      } else if (coupon.type === 'fixed_product') {
        // Fixed product discount would need to be applied differently
        discountAmount = Math.min(parseFloat(coupon.amount) * processedItems.length, subtotal);
      }

      // Ensure discount doesn't exceed subtotal
      discountAmount = Math.min(discountAmount, subtotal);
    }

    // Calculate tax (simplified - in real app, would calculate based on shipping address)
    const taxRate = 0.1; // 10% tax rate
    taxAmount = (subtotal - discountAmount) * taxRate;

    // Calculate total
    const totalAmount = subtotal - discountAmount + taxAmount;

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      orderId: `ORD-${Date.now()}-${req.user.id}`,
      paymentMethod,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      billingAddress,
      shippingAddress,
      couponCode,
      currency: 'USD',
      affiliateId: req.cookies.affiliate_ref || req.body.affiliateId || null,
      ip: req.ip
    });

    // Create order items
    for (const item of processedItems) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        courseId: item.courseId,
        name: item.name,
        sku: item.sku,
        type: item.type,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        taxAmount: item.taxAmount,
        discountAmount: item.discountAmount
      });
    }

    // Update coupon usage count
    if (couponCode) {
      await Coupon.increment('usedCount', { where: { code: couponCode.toUpperCase() } });
    }

    // Clear user's cart
    await Cart.destroy({ where: { userId: req.user.id } });

    // Emit Order Created Event
    eventBus.emit(eventBus.ORDER_CREATED, { order, items: processedItems, req });

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error(`Error creating order: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private/Admin
exports.updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Only admin can update orders
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    const { orderStatus, paymentStatus, trackingNumber, notes } = req.body;

    const updateData = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (notes) updateData.notes = notes;

    // Update timestamps based on status changes
    if (orderStatus === 'delivered' && !order.deliveredAt) {
      updateData.deliveredAt = new Date();
    }
    if (orderStatus === 'shipped' && !order.shippedAt) {
      updateData.shippedAt = new Date();
    }
    if (orderStatus === 'cancelled' && !order.cancelledAt) {
      updateData.cancelledAt = new Date();
    }
    if (paymentStatus === 'completed' && !order.completedAt) {
      updateData.completedAt = new Date();
    }

    const updatedOrder = await order.update(updateData);

    // Emit Order Updated Event
    eventBus.emit(eventBus.ORDER_UPDATED, { order: updatedOrder, previousStatus: order.orderStatus, req });

    // If order is completed (paid), emit Order Completed event
    if (paymentStatus === 'completed' && order.paymentStatus !== 'completed') {
      eventBus.emit(eventBus.ORDER_COMPLETED, { order: updatedOrder, req });
    }

    res.status(200).json({
      success: true,
      data: updatedOrder
    });
  } catch (error) {
    logger.error(`Error updating order: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order'
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
exports.deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Only admin can delete orders
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this order'
      });
    }

    await order.destroy();

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    logger.error(`Error deleting order: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting order'
    });
  }
};

// @desc    Get orders for logged in user
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'slug', 'price', 'previewImage']
            },
            {
              model: Course,
              as: 'course',
              attributes: ['id', 'title', 'slug', 'price', 'previewImage']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    logger.error(`Error getting user orders: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user orders'
    });
  }
};

// @desc    Get order stats
// @route   GET /api/orders/stats
// @access  Private/Admin
exports.getOrderStats = async (req, res, next) => {
  try {
    // Only admin can access stats
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view order stats'
      });
    }

    const stats = await Order.findAll({
      attributes: [
        'orderStatus',
        'paymentStatus',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'totalRevenue']
      ],
      group: ['orderStatus', 'paymentStatus'],
      raw: true
    });

    const totalOrders = await Order.count();
    const totalRevenue = await Order.sum('totalAmount', {
      where: { paymentStatus: 'completed' }
    });

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue || 0,
        stats
      }
    });
  } catch (error) {
    logger.error(`Error getting order stats: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order stats'
    });
  }
};