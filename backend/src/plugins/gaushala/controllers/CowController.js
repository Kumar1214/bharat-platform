// Gaushala Plugin - Cow Controller
const { Cow, Gaushala } = require('../models');

class CowController {
    // List all cows (public)
    async list(req, res) {
        try {
            const { gaushalaId, status, page = 1, limit = 20 } = req.query;

            const where = {};
            if (gaushalaId) where.gaushalaId = gaushalaId;
            if (status) where.adoptionStatus = status;

            const offset = (page - 1) * limit;

            const { count, rows } = await Cow.findAndCountAll({
                where,
                include: [{ model: Gaushala, attributes: ['id', 'name', 'city', 'state'] }],
                limit: parseInt(limit),
                offset,
                order: [['createdAt', 'DESC']]
            });

            res.json({
                success: true,
                data: {
                    cows: rows,
                    total: count,
                    page: parseInt(page),
                    pages: Math.ceil(count / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get cow by ID (public)
    async getById(req, res) {
        try {
            const cow = await Cow.findByPk(req.params.id, {
                include: [{ model: Gaushala }]
            });

            if (!cow) {
                return res.status(404).json({ success: false, message: 'Cow not found' });
            }

            res.json({ success: true, data: cow });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Create cow (gaushala owner only)
    async create(req, res) {
        try {
            // Verify user owns a gaushala
            const gaushala = await Gaushala.findOne({ where: { ownerId: req.user.id } });
            if (!gaushala) {
                return res.status(403).json({ success: false, message: 'You do not own a gaushala' });
            }

            const cowData = {
                ...req.body,
                gaushalaId: gaushala.id
            };

            const cow = await Cow.create(cowData);

            // Update gaushala occupancy
            await gaushala.increment('currentOccupancy');

            res.status(201).json({ success: true, data: cow });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // Update cow (gaushala owner only)
    async update(req, res) {
        try {
            const cow = await Cow.findByPk(req.params.id, {
                include: [{ model: Gaushala }]
            });

            if (!cow) {
                return res.status(404).json({ success: false, message: 'Cow not found' });
            }

            // Verify ownership
            if (cow.Gaushala.ownerId !== req.user.id) {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await cow.update(req.body);

            res.json({ success: true, data: cow });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // Delete cow (gaushala owner only)
    async delete(req, res) {
        try {
            const cow = await Cow.findByPk(req.params.id, {
                include: [{ model: Gaushala }]
            });

            if (!cow) {
                return res.status(404).json({ success: false, message: 'Cow not found' });
            }

            // Verify ownership
            if (cow.Gaushala.ownerId !== req.user.id) {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            // Check if cow is adopted
            if (cow.adoptionStatus !== 'available') {
                return res.status(400).json({ success: false, message: 'Cannot delete adopted cow' });
            }

            await cow.destroy();

            // Update gaushala occupancy
            await cow.Gaushala.decrement('currentOccupancy');

            res.json({ success: true, message: 'Cow deleted successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new CowController();
