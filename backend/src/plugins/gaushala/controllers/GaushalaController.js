const { Gaushala, Cow, Adoption, Donation } = require('../models');
const { Op } = require('sequelize');

class GaushalaController {
    // Get all gaushalas (public)
    async getAll(req, res) {
        try {
            const { page = 1, limit = 10, search, searchTerm, city, state } = req.query;
            const query = search || searchTerm;
            const offset = (page - 1) * limit;

            const where = { isActive: true };
            if (search) {
                where.name = { [Op.like]: `%${search}%` };
            }
            if (city) where.city = city;
            if (state) where.state = state;

            const { rows: gaushalas, count } = await Gaushala.findAndCountAll({
                where,
                limit: parseInt(limit),
                offset,
                include: [{ model: Cow, as: 'cows' }],
                order: [['createdAt', 'DESC']]
            });

            res.json({
                success: true,
                data: gaushalas,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    pages: Math.ceil(count / limit)
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get single gaushala
    async getById(req, res) {
        try {
            const gaushala = await Gaushala.findByPk(req.params.id, {
                include: [{ model: Cow, as: 'cows' }]
            });

            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }

            res.json({ success: true, data: gaushala });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Create gaushala (gaushala owner only)
    async create(req, res) {
        try {
            const gaushalaData = {
                ...req.body,
                ownerId: req.user.id
            };

            const gaushala = await Gaushala.create(gaushalaData);

            res.status(201).json({
                success: true,
                message: 'Gaushala created successfully',
                data: gaushala
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Update gaushala
    async update(req, res) {
        try {
            const gaushala = await Gaushala.findByPk(req.params.id);

            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }

            // Check ownership
            if (gaushala.ownerId !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await gaushala.update(req.body);

            res.json({
                success: true,
                message: 'Gaushala updated successfully',
                data: gaushala
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Delete gaushala
    async delete(req, res) {
        try {
            const gaushala = await Gaushala.findByPk(req.params.id);

            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }

            // Check ownership
            if (gaushala.ownerId !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await gaushala.destroy();

            res.json({
                success: true,
                message: 'Gaushala deleted successfully'
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get my gaushalas (owner)
    async getMyGaushalas(req, res) {
        try {
            const gaushalas = await Gaushala.findAll({
                where: { ownerId: req.user.id },
                include: [{ model: Cow, as: 'cows' }],
                order: [['createdAt', 'DESC']]
            });

            res.json({ success: true, data: gaushalas });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get gaushala statistics
    async getStats(req, res) {
        try {
            const gaushala = await Gaushala.findByPk(req.params.id, {
                include: [
                    { model: Cow, as: 'cows' },
                    { model: Adoption, as: 'adoptions' },
                    { model: Donation, as: 'donations' }
                ]
            });

            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }

            const stats = {
                totalCows: gaushala.cows.length,
                availableCows: gaushala.cows.filter(c => c.adoptionStatus === 'available').length,
                adoptedCows: gaushala.cows.filter(c => c.adoptionStatus === 'adopted').length,
                totalAdoptions: gaushala.adoptions.length,
                totalDonations: gaushala.donations.reduce((sum, d) => sum + d.amount, 0),
                occupancyRate: ((gaushala.cows.length / gaushala.capacity) * 100).toFixed(2)
            };

            res.json({ success: true, data: stats });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Verify gaushala (admin only) - Stub
    async verify(req, res) {
        try {
            const gaushala = await Gaushala.findByPk(req.params.id);
            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }
            await gaushala.update({ isVerified: true });
            res.json({ success: true, message: 'Gaushala verified successfully', data: gaushala });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new GaushalaController();
