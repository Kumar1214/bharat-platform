const { Donation, Gaushala, User } = require('../models');
const Certificate80GService = require('../services/Certificate80GService');

class DonationController {
    // Create donation
    async create(req, res) {
        try {
            const { gaushalaId, amount, donorName, donorEmail, donorPhone, panNumber, purpose } = req.body;

            const gaushala = await Gaushala.findByPk(gaushalaId);
            if (!gaushala) {
                return res.status(404).json({ success: false, message: 'Gaushala not found' });
            }

            const donation = await Donation.create({
                gaushalaId,
                donorId: req.user?.id,
                amount,
                donorName,
                donorEmail,
                donorPhone,
                panNumber,
                purpose,
                paymentStatus: 'pending',
                transactionId: `TXN${Date.now()}`
            });

            res.status(201).json({
                success: true,
                message: 'Donation created successfully',
                data: donation
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get all donations (admin/owner)
    async getAll(req, res) {
        try {
            const { page = 1, limit = 10, gaushalaId, status } = req.query;
            const offset = (page - 1) * limit;

            const where = {};
            if (gaushalaId) where.gaushalaId = gaushalaId;
            if (status) where.paymentStatus = status;

            // If gaushala owner, filter by their gaushalas
            if (req.user.role === 'gaushala_owner') {
                const gaushalas = await Gaushala.findAll({
                    where: { ownerId: req.user.id },
                    attributes: ['id']
                });
                where.gaushalaId = gaushalas.map(g => g.id);
            }

            const { rows: donations, count } = await Donation.findAndCountAll({
                where,
                limit: parseInt(limit),
                offset,
                include: [
                    { model: Gaushala, as: 'gaushala' },
                    { model: User, as: 'donor', attributes: ['id', 'name', 'email'] }
                ],
                order: [['createdAt', 'DESC']]
            });

            res.json({
                success: true,
                data: donations,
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

    // Get my donations (user)
    async getMyDonations(req, res) {
        try {
            const donations = await Donation.findAll({
                where: { donorId: req.user.id },
                include: [{ model: Gaushala, as: 'gaushala' }],
                order: [['createdAt', 'DESC']]
            });

            res.json({ success: true, data: donations });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get donation by ID
    async getById(req, res) {
        try {
            const donation = await Donation.findByPk(req.params.id, {
                include: [{ model: Gaushala, as: 'gaushala' }]
            });

            if (!donation) {
                return res.status(404).json({ success: false, message: 'Donation not found' });
            }

            // Authorization check (admin or owner of gaushala or donor)
            if (req.user.role === 'admin') {
                return res.json({ success: true, data: donation });
            }

            if (req.user.role === 'gaushala_owner') {
                const gaushala = await Gaushala.findByPk(donation.gaushalaId);
                if (gaushala.ownerId === req.user.id) {
                    return res.json({ success: true, data: donation });
                }
            }

            if (donation.donorId === req.user.id) {
                return res.json({ success: true, data: donation });
            }

            return res.status(403).json({ success: false, message: 'Not authorized' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Update payment status (payment gateway webhook)
    async updatePaymentStatus(req, res) {
        try {
            const { transactionId, status, paymentId } = req.body;

            const donation = await Donation.findOne({ where: { transactionId } });
            if (!donation) {
                return res.status(404).json({ success: false, message: 'Donation not found' });
            }

            await donation.update({
                paymentStatus: status,
                paymentId,
                paidAt: status === 'completed' ? new Date() : null
            });

            // Generate 80G certificate if payment completed
            if (status === 'completed' && donation.panNumber) {
                const certificate = await Certificate80GService.generate(donation);
                await donation.update({ certificate80G: certificate.url });
            }

            res.json({
                success: true,
                message: 'Payment status updated',
                data: donation
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get donation statistics
    async getStats(req, res) {
        try {
            const { gaushalaId } = req.query;

            const where = { paymentStatus: 'completed' };
            if (gaushalaId) where.gaushalaId = gaushalaId;

            // If gaushala owner, filter by their gaushalas
            if (req.user.role === 'gaushala_owner') {
                const gaushalas = await Gaushala.findAll({
                    where: { ownerId: req.user.id },
                    attributes: ['id']
                });
                where.gaushalaId = gaushalas.map(g => g.id);
            }

            const donations = await Donation.findAll({ where });

            const stats = {
                totalDonations: donations.length,
                totalAmount: donations.reduce((sum, d) => sum + d.amount, 0),
                averageDonation: donations.length > 0
                    ? (donations.reduce((sum, d) => sum + d.amount, 0) / donations.length).toFixed(2)
                    : 0,
                thisMonth: donations.filter(d => {
                    const donationDate = new Date(d.paidAt);
                    const now = new Date();
                    return donationDate.getMonth() === now.getMonth() &&
                        donationDate.getFullYear() === now.getFullYear();
                }).reduce((sum, d) => sum + d.amount, 0)
            };

            res.json({ success: true, data: stats });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Download 80G certificate
    async download80G(req, res) {
        try {
            const donation = await Donation.findByPk(req.params.id);

            if (!donation) {
                return res.status(404).json({ success: false, message: 'Donation not found' });
            }

            if (donation.donorId !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ success: false, message: 'Not authorized' });
            }

            if (!donation.certificate80G) {
                return res.status(404).json({ success: false, message: 'Certificate not generated yet' });
            }

            res.json({
                success: true,
                data: { certificateUrl: donation.certificate80G }
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new DonationController();
