const Attribute = require('./Attribute');

// @desc    Get all attributes
// @route   GET /api/marketplace/attributes
// @access  Public
exports.getAttributes = async (req, res) => {
    try {
        const attributes = await Attribute.findAll({
            where: { isActive: true }
        });
        res.status(200).json({ success: true, count: attributes.length, data: attributes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get single attribute
// @route   GET /api/marketplace/attributes/:id
// @access  Public
exports.getAttribute = async (req, res) => {
    try {
        const attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }
        res.status(200).json({ success: true, data: attribute });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new attribute
// @route   POST /api/marketplace/attributes
// @access  Private (Admin)
exports.createAttribute = async (req, res) => {
    try {
        const attribute = await Attribute.create(req.body);
        res.status(201).json({ success: true, data: attribute });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Update attribute
// @route   PUT /api/marketplace/attributes/:id
// @access  Private (Admin)
exports.updateAttribute = async (req, res) => {
    try {
        let attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }

        attribute = await attribute.update(req.body);
        res.status(200).json({ success: true, data: attribute });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete attribute
// @route   DELETE /api/marketplace/attributes/:id
// @access  Private (Admin)
exports.deleteAttribute = async (req, res) => {
    try {
        const attribute = await Attribute.findByPk(req.params.id);
        if (!attribute) {
            return res.status(404).json({ success: false, message: 'Attribute not found' });
        }

        await attribute.destroy();
        res.status(200).json({ success: true, message: 'Attribute deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
