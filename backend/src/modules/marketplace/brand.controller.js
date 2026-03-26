const Brand = require('./Brand');

// @desc    Get all brands
// @route   GET /api/marketplace/brands
// @access  Public
exports.getBrands = async (req, res) => {
    try {
        const brands = await Brand.findAll({
            where: { isActive: true },
            order: [['name', 'ASC']]
        });
        res.status(200).json({ success: true, count: brands.length, data: brands });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get single brand
// @route   GET /api/marketplace/brands/:id
// @access  Public
exports.getBrand = async (req, res) => {
    try {
        const brand = await Brand.findByPk(req.params.id);
        if (!brand) {
            return res.status(404).json({ success: false, message: 'Brand not found' });
        }
        res.status(200).json({ success: true, data: brand });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new brand
// @route   POST /api/marketplace/brands
// @access  Private (Admin/Vendor)
exports.createBrand = async (req, res) => {
    try {
        const brand = await Brand.create(req.body);
        res.status(201).json({ success: true, data: brand });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Update brand
// @route   PUT /api/marketplace/brands/:id
// @access  Private (Admin/Vendor)
exports.updateBrand = async (req, res) => {
    try {
        let brand = await Brand.findByPk(req.params.id);
        if (!brand) {
            return res.status(404).json({ success: false, message: 'Brand not found' });
        }

        brand = await brand.update(req.body);
        res.status(200).json({ success: true, data: brand });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete brand
// @route   DELETE /api/marketplace/brands/:id
// @access  Private (Admin)
exports.deleteBrand = async (req, res) => {
    try {
        const brand = await Brand.findByPk(req.params.id);
        if (!brand) {
            return res.status(404).json({ success: false, message: 'Brand not found' });
        }

        await brand.destroy();
        res.status(200).json({ success: true, message: 'Brand deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
