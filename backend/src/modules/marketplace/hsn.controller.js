const HsnCode = require('./HsnCode');
const Category = require('../../models/Category');
const { Op } = require('sequelize');
const asyncHandler = require('../../shared/middleware/asyncHandler');
const ErrorResponse = require('../../shared/utils/errorResponse');

// @desc    Get all HSN codes
// @route   GET /api/hsn-codes
// @access  Public
exports.getAllHsnCodes = asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, category, search } = req.query;

    const where = {};
    if (category) {
        where.category = category;
    }
    if (search) {
        where[Op.or] = [
            { code: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } }
        ];
    }

    const { count, rows } = await HsnCode.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit),
        order: [['code', 'ASC']]
    });

    res.status(200).json({
        success: true,
        count,
        pagination: {
            total: count,
            page: parseInt(page),
            pages: Math.ceil(count / parseInt(limit))
        },
        data: rows
    });
});

// @desc    Get single HSN code
// @route   GET /api/hsn-codes/:code
// @access  Public
exports.getHsnCode = asyncHandler(async (req, res, next) => {
    const hsnCode = await HsnCode.findOne({
        where: { code: req.params.code }
    });

    if (!hsnCode) {
        return next(new ErrorResponse(`HSN code not found: ${req.params.code}`, 404));
    }

    res.status(200).json({
        success: true,
        data: hsnCode
    });
});

// @desc    Get GST rate by HSN code
// @route   GET /api/hsn-codes/:code/rate
// @access  Public
exports.getGstRate = asyncHandler(async (req, res, next) => {
    const hsnCode = await HsnCode.findOne({
        where: { code: req.params.code, isActive: true }
    });

    if (!hsnCode) {
        return next(new ErrorResponse(`HSN code not found: ${req.params.code}`, 404));
    }

    // Calculate CGST and SGST (half of total GST for intra-state)
    const cgstRate = parseFloat(hsnCode.gstRate) / 2;
    const sgstRate = parseFloat(hsnCode.gstRate) / 2;
    const igstRate = parseFloat(hsnCode.gstRate); // IGST is same as total for inter-state

    res.status(200).json({
        success: true,
        data: {
            hsnCode: hsnCode.code,
            description: hsnCode.description,
            gstRate: parseFloat(hsnCode.gstRate),
            cgstRate,
            sgstRate,
            igstRate,
            isFmcg: hsnCode.isFmcg,
            category: hsnCode.category
        }
    });
});

// @desc    Get GST rate by category
// @route   GET /api/hsn-codes/category/:category/rate
// @access  Public
exports.getGstRateByCategory = asyncHandler(async (req, res, next) => {
    const category = req.params.category;

    const hsnCode = await HsnCode.findOne({
        where: {
            category: { [Op.like]: `%${category}%` },
            isActive: true
        },
        order: [['gstRate', 'ASC']]
    });

    if (!hsnCode) {
        return next(new ErrorResponse(`No HSN code found for category: ${category}`, 404));
    }

    res.status(200).json({
        success: true,
        data: {
            category: hsnCode.category,
            defaultHsnCode: hsnCode.code,
            gstRate: parseFloat(hsnCode.gstRate),
            isFmcg: hsnCode.isFmcg,
            message: hsnCode.isFmcg ? 'This category requires FSSAI for food products' : null
        }
    });
});

// @desc    Create HSN code (Admin)
// @route   POST /api/hsn-codes
// @access  Private/Admin
exports.createHsnCode = asyncHandler(async (req, res) => {
    const { code, description, gstRate, category, isFmcg, notes } = req.body;

    // Calculate IGST, CGST, SGST
    const igstRate = parseFloat(gstRate);
    const cgstRate = igstRate / 2;
    const sgstRate = igstRate / 2;

    const hsnCode = await HsnCode.create({
        code,
        description,
        gstRate,
        igstRate,
        cgstRate,
        sgstRate,
        category,
        isFmcg: isFmcg || false,
        notes
    });

    res.status(201).json({
        success: true,
        data: hsnCode
    });
});

// @desc    Update HSN code (Admin)
// @route   PUT /api/hsn-codes/:id
// @access  Private/Admin
exports.updateHsnCode = asyncHandler(async (req, res, next) => {
    let hsnCode = await HsnCode.findByPk(req.params.id);

    if (!hsnCode) {
        return next(new ErrorResponse(`HSN code not found with id: ${req.params.id}`, 404));
    }

    const { gstRate } = req.body;

    // Recalculate tax rates if GST is updated
    if (gstRate) {
        req.body.igstRate = parseFloat(gstRate);
        req.body.cgstRate = parseFloat(gstRate) / 2;
        req.body.sgstRate = parseFloat(gstRate) / 2;
    }

    hsnCode = await hsnCode.update(req.body);

    res.status(200).json({
        success: true,
        data: hsnCode
    });
});

// @desc    Delete HSN code (Admin)
// @route   DELETE /api/hsn-codes/:id
// @access  Private/Admin
exports.deleteHsnCode = asyncHandler(async (req, res, next) => {
    const hsnCode = await HsnCode.findByPk(req.params.id);

    if (!hsnCode) {
        return next(new ErrorResponse(`HSN code not found with id: ${req.params.id}`, 404));
    }

    await hsnCode.destroy();

    res.status(200).json({
        success: true,
        message: 'HSN code deleted successfully'
    });
});

// @desc    Seed default HSN codes
// @route   POST /api/hsn-codes/seed
// @access  Private/Admin
exports.seedHsnCodes = asyncHandler(async (req, res) => {
    const results = [];

    for (const hsnData of HsnCode.seedData) {
        const [hsnCode, created] = await HsnCode.findOrCreate({
            where: { code: hsnData.code },
            defaults: {
                ...hsnData,
                igstRate: hsnData.gstRate,
                cgstRate: hsnData.gstRate / 2,
                sgstRate: hsnData.gstRate / 2
            }
        });
        results.push({ code: hsnData.code, status: created ? 'created' : 'exists' });
    }

    res.status(200).json({
        success: true,
        message: 'HSN codes seeded successfully',
        results
    });
});

// @desc    Get all categories with their default GST rates
// @route   GET /api/hsn-codes/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
    const categories = await HsnCode.findAll({
        attributes: ['category', 'gstRate', 'isFmcg', 'code'],
        group: ['category', 'gstRate', 'isFmcg', 'code'],
        order: [['category', 'ASC']]
    });

    res.status(200).json({
        success: true,
        data: categories
    });
});

// @desc    Calculate GST for a product
// @route   POST /api/hsn-codes/calculate-gst
// @access  Public
exports.calculateGst = asyncHandler(async (req, res) => {
    const { hsnCode, price, quantity = 1, isInterState = false } = req.body;

    if (!hsnCode || !price) {
        return res.status(400).json({
            success: false,
            message: 'HSN code and price are required'
        });
    }

    const hsn = await HsnCode.findOne({
        where: { code: hsnCode, isActive: true }
    });

    if (!hsn) {
        return res.status(404).json({
            success: false,
            message: 'Invalid HSN code'
        });
    }

    const taxableValue = parseFloat(price) * parseInt(quantity);
    const gstRate = parseFloat(hsn.gstRate);
    const gstAmount = (taxableValue * gstRate) / 100;

    let cgst = 0, sgst = 0, igst = 0;

    if (isInterState) {
        igst = gstAmount;
    } else {
        cgst = gstAmount / 2;
        sgst = gstAmount / 2;
    }

    res.status(200).json({
        success: true,
        data: {
            hsnCode: hsn.code,
            description: hsn.description,
            taxableValue,
            cgstRate: isInterState ? 0 : cgstRate = gstRate / 2,
            sgstRate: isInterState ? 0 : sgstRate = gstRate / 2,
            igstRate: isInterState ? gstRate : 0,
            cgst,
            sgst,
            igst,
            totalGst: gstAmount,
            grandTotal: taxableValue + gstAmount,
            isFmcg: hsn.isFmcg,
            message: hsn.isFmcg ? 'FSSAI required for food products' : null
        }
    });
});
