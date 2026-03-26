const Product = require('../../modules/marketplace/Product');
const Order = require('../../modules/marketplace/Order');
const VendorProfile = require('../../modules/marketplace/VendorProfile');
const User = require('../../modules/identity/User');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const { Op } = require('sequelize');

// @desc    Get vendor dashboard stats
// @route   GET /api/ecommerce/vendors/dashboard/stats
// @access  Private/Vendor
exports.getVendorStats = asyncHandler(async (req, res) => {
  // Get products count
  const productsCount = await Product.count({ where: { vendorId: req.user.id } });

  // Get orders count and revenue
  // Find products owned by vendor to filter orders
  // In SQL, we can join explicitly or search JSON if OrderItems is JSON
  // OrderItems is JSON in Order.js, containing { product: id }
  // This is hard to join in SQL directly on JSON without specific dialect support (MySQL 5.7+ supports ->)
  // For simplicity: fetch all products IDs, then search in JSON.

  /* const products = await Product.findAll({
    where: { vendorId: req.user.id },
    attributes: ['id']
  }); */
  // const productIds = products.map(p => p.id);

  // If dialect supports JSON operations fully (Postgres/MySQL)
  // But let's standard way: findAll orders, filter in memory if volume low or use dialect specific Op
  // Assuming volume is manageable for this logic or we use improved schema later
  // Better: Order has 'vendorId' column if single vendor per order. 
  // Order.js has `vendorId`!

  const ordersCount = await Order.count({ where: { vendorId: req.user.id } });

  // To get revenue, sum totalPrice
  const revenueResult = await Order.sum('totalPrice', { where: { vendorId: req.user.id } });
  const totalRevenue = revenueResult || 0;

  res.json({
    success: true,
    data: {
      productsCount,
      ordersCount,
      totalRevenue
    }
  });
});

// @desc    Get vendor products
// @route   GET /api/ecommerce/vendors/products
// @access  Private/Vendor
exports.getVendorProducts = asyncHandler(async (req, res) => {
  const products = await Product.findAll({
    where: { vendorId: req.user.id },
    order: [['createdAt', 'DESC']]
  });

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get vendor orders
// @route   GET /api/ecommerce/vendors/orders
// @access  Private/Vendor
exports.getVendorOrders = asyncHandler(async (req, res) => {
  const orders = await Order.findAll({
    where: { vendorId: req.user.id },
    include: [
      { model: User, as: 'user', attributes: ['name', 'email'] }
    ],
    order: [['createdAt', 'DESC']]
  });

  res.json({
    success: true,
    count: orders.length,
    data: orders
  });
});

// @desc    Update order status
// @route   PUT /api/ecommerce/vendors/orders/:id/status
// @access  Private/Vendor
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;

  const order = await Order.findByPk(orderId);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Check ownership
  if (order.vendorId !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to update this order');
  }

  // Update order status
  await order.update({ status });

  res.json({
    success: true,
    data: order
  });
});

// @desc    Register a new vendor
// @route   POST /api/ecommerce/vendors
// @access  Private
exports.registerVendor = asyncHandler(async (req, res) => {
  const { storeName, storeDescription, address, contactEmail, contactPhone, gstNumber } = req.body;

  const vendorExists = await VendorProfile.findOne({ where: { userId: req.user.id } });
  if (vendorExists) {
    res.status(400);
    throw new Error('Vendor profile already exists for this user');
  }

  const vendor = await VendorProfile.create({
    userId: req.user.id,
    storeName,
    storeDescription,
    address,
    contactEmail: contactEmail || req.user.email,
    contactPhone,
    gstNumber
  });

  res.status(201).json({
    success: true,
    data: vendor
  });
});

// @desc    Get current vendor profile
// @route   GET /api/ecommerce/vendors/me
// @access  Private
exports.getVendorProfile = asyncHandler(async (req, res) => {
  const vendor = await VendorProfile.findOne({ where: { userId: req.user.id } });
  if (!vendor) {
    res.status(404);
    throw new Error('Vendor profile not found');
  }
  res.status(200).json({ success: true, data: vendor });
});

// @desc    Get all vendors (Admin)
// @route   GET /api/ecommerce/vendors (Admin)
// @access  Private/Admin
exports.getAllVendors = asyncHandler(async (req, res) => {
  const vendors = await VendorProfile.findAll({
    include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
  });
  res.status(200).json({ success: true, count: vendors.length, data: vendors });
});

// @desc    Update vendor status (Admin)
// @route   PUT /api/ecommerce/vendors/:id/status
// @access  Private/Admin
exports.updateVendorStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const vendor = await VendorProfile.findByPk(req.params.id);

  if (!vendor) {
    res.status(404);
    throw new Error('Vendor not found');
  }

  await vendor.update({ status });

  if (status === 'approved') {
    const user = await User.findByPk(vendor.userId);
    if (user && user.role !== 'admin') {
      user.role = 'vendor';
      await user.save();
    }
  }

  res.status(200).json({ success: true, data: vendor });
});

// @desc    Create a new vendor (Admin) - Creates User + Vendor Profile
// @route   POST /api/ecommerce/vendors/admin/create
// @access  Private/Admin
exports.createVendorByAdmin = asyncHandler(async (req, res) => {
  const { name, email, phone, businessName, address } = req.body;

  // 1. Check/Create User
  let user = await User.findOne({ where: { email } });

  if (!user) {
    // SECURITY: Generate secure random temporary password
    const crypto = require('crypto');
    const tempPassword = crypto.randomBytes(8).toString('hex'); // 16-char random password

    // Create new user with random temporary password
    user = await User.create({
      name,
      email,
      password: tempPassword, // ✅ Random secure password (not hardcoded)
      role: 'vendor',
      phone
    });

    // Log temporary password for admin to share with vendor
    // In production, this should be emailed to the vendor directly
    const logger = require('../../utils/logger');
    logger.info(`[Vendor Creation] Temporary password for ${email}: ${tempPassword}`);
    logger.warn(`[SECURITY] Temporary password generated for vendor ${email}. Must be changed on first login.`);

    // Return temporary password in response (admin will share securely with vendor)
    user._tempPassword = tempPassword;
  } else {
    // If user exists, upgrade role if not admin
    if (user.role !== 'admin') {
      user.role = 'vendor';
      await user.save();
    }
  }

  // 2. Check Vendor Profile
  const vendorExists = await VendorProfile.findOne({ where: { userId: user.id } });
  if (vendorExists) {
    res.status(400);
    throw new Error('Vendor profile already exists for this user');
  }

  // 3. Create Vendor Profile
  const vendor = await VendorProfile.create({
    userId: user.id,
    storeName: businessName,
    storeDescription: `Store for ${businessName}`, // Default description
    address,
    contactEmail: email,
    contactPhone: phone,
    gstNumber: null, // Optional in this flow
    status: 'active' // Auto-approve if created by admin
  });

  // Prepare response
  const responseData = {
    success: true,
    message: user._tempPassword
      ? 'Vendor created successfully. Temporary password generated - share securely and require change on first login.'
      : 'Vendor profile created/updated successfully',
    data: {
      vendor,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    }
  };

  // Include temporary password ONLY if newly created (not for existing user)
  if (user._tempPassword) {
    responseData.data.temporaryPassword = user._tempPassword;
    responseData.data.requirePasswordChange = true;
    delete user._tempPassword; // Clean up internal property
  }

  res.status(201).json(responseData);
});