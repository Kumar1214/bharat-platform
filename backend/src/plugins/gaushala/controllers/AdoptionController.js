const { Adoption, Cow, Gaushala } = require('../models');
const User = require('../../../modules/identity/User');

class AdoptionController {
    // Create adoption
    async create(req, res) {
        try {
            const { cowId, duration, monthlyAmount } = req.body;

            // Check cow availability
            const cow = await Cow.findByPk(cowId, {
                include: [{ model: Gaushala, as: 'gaushala' }]
            });

            if (!cow) {
                return res.status(404).json({ success: false, message: 'Cow not found' });
            }

            if (cow.adoptionStatus !== 'available') {
                return res.status(400).json({ success: false, message: 'Cow is not available for adoption' });
            }

            const adoption = await Adoption.create({
                cowId,
                adopterId: req.user.id,
                gaushalaId: cow.gaushalaId,
                duration,
                monthlyAmount,
                totalAmount: monthlyAmount * duration,
                startDate: new Date(),
                endDate: new Date(Date.now() + duration * 30 * 24 * 60 * 60 * 1000),
                status: 'pending'
            });

            // Update cow status
            await cow.update({ adoptionStatus: 'pending' });

            res.status(201).json({
                success: true,
                message: 'Adoption request created successfully',
                data: adoption
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get all adoptions (admin/owner)
    async getAll(req, res) {
        try {
            const { page = 1, limit = 10, status, gaushalaId } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (status) where.status = status;
            if (gaushalaId) where.gaushalaId = gaushalaId;

            // If gaushala owner, filter by their gaushalas
            if (req.user.role === 'gaushala_owner') {
                const gaushalas = await Gaushala.findAll({
                    where: { ownerId: req.user.id },
                    attributes: ['id']
                });
                where.gaushalaId = gaushalas.map(g => g.id);
            }

            const { rows: adoptions, count } = await Adoption.findAndCountAll({
                where,
                limit: parseInt(limit),
                offset,
                include: [
                    { model: Cow, as: 'cow' },
                    { model: Gaushala, as: 'gaushala' },
                    { model: User, as: 'adopter', attributes: ['id', 'name', 'email'] }
                ],
                order: [['createdAt', 'DESC']]
            });

            res.json({
                success: true,
                data: adoptions,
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

    // Get my adoptions (user)
    async getMyAdoptions(req, res) {
        try {
            const adoptions = await Adoption.findAll({
                where: { adopterId: req.user.id },
                include: [
                    { model: Cow, as: 'cow' },
                    { model: Gaushala, as: 'gaushala' }
                ],
                order: [['createdAt', 'DESC']]
            });

            res.json({ success: true, data: adoptions });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get adoption by ID
    async getById(req, res) {
        try {
            const adoption = await Adoption.findByPk(req.params.id, {
                include: [
                    { model: Cow, as: 'cow' },
                    { model: Gaushala, as: 'gaushala' }
                ]
            });

            if (!adoption) {
                return res.status(404).json({ success: false, message: 'Adoption not found' });
            }

            // Authorization check
            if (req.user.role === 'admin') {
                return res.json({ success: true, data: adoption });
            }

            if (req.user.role === 'gaushala_owner') {
                const gaushala = await Gaushala.findByPk(adoption.gaushalaId);
                if (gaushala.ownerId === req.user.id) {
                    return res.json({ success: true, data: adoption });
                }
            }

            if (adoption.adopterId === req.user.id) {
                return res.json({ success: true, data: adoption });
            }

            return res.status(403).json({ success: false, message: 'Not authorized' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Approve adoption (gaushala owner/admin)
    async approve(req, res) {
        try {
            const adoption = await Adoption.findByPk(req.params.id, {
                include: [{ model: Cow, as: 'cow' }]
            });

            if (!adoption) {
                return res.status(404).json({ success: false, message: 'Adoption not found' });
            }

            // Check authorization
            const gaushala = await Gaushala.findByPk(adoption.gaushalaId);
            if (gaushala.ownerId !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await adoption.update({ status: 'active' });
            await adoption.cow.update({ adoptionStatus: 'adopted' });

            res.json({
                success: true,
                message: 'Adoption approved successfully',
                data: adoption
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Reject adoption
    async reject(req, res) {
        try {
            const adoption = await Adoption.findByPk(req.params.id, {
                include: [{ model: Cow, as: 'cow' }]
            });

            if (!adoption) {
                return res.status(404).json({ success: false, message: 'Adoption not found' });
            }

            // Check authorization
            const gaushala = await Gaushala.findByPk(adoption.gaushalaId);
            if (gaushala.ownerId !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await adoption.update({ status: 'rejected' });
            await adoption.cow.update({ adoptionStatus: 'available' });

            res.json({
                success: true,
                message: 'Adoption rejected',
                data: adoption
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Cancel adoption (user)
    async cancel(req, res) {
        try {
            const adoption = await Adoption.findByPk(req.params.id, {
                include: [{ model: Cow, as: 'cow' }]
            });

            if (!adoption) {
                return res.status(404).json({ success: false, message: 'Adoption not found' });
            }

            if (adoption.adopterId !== req.user.id) {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            await adoption.update({ status: 'cancelled' });
            await adoption.cow.update({ adoptionStatus: 'available' });

            res.json({
                success: true,
                message: 'Adoption cancelled successfully'
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new AdoptionController();
