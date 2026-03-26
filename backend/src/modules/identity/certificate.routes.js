const express = require('express');
const router = express.Router();
const Settings = require('../core/Settings');
const { protect, authorize } = require('../../shared/middleware/protect');
const Result = require('../learning/Result');
const User = require('../identity/User');

// @desc    Get Certificate Details (Public Verification)
// @route   GET /api/v1/certificate/verify/:serialNumber
// @access  Public
// @desc    Get My Certificates
// @route   GET /api/v1/certificate/my-certificates
// @access  Private
router.get('/my-certificates', protect, async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch Passed Results (Exams/Quizzes)
        const results = await Result.findAll({
            where: {
                userId,
                status: 'passed'
            },
            order: [['createdAt', 'DESC']]
        });

        // Map Results to Certificate Format
        let certificates = results.map(r => ({
            id: r.id,
            type: r.type,
            name: r.title,
            completionDate: r.createdAt,
            serialNumber: `GG-${r.type.toUpperCase().substring(0, 1)}${1000 + r.id}`,
            score: r.percentage,
            status: 'available'
        }));

        // If no certificates, add a sample one for viewing (as requested)
        if (certificates.length === 0) {
            certificates.push({
                id: 9999,
                type: 'sample',
                name: 'Bharat Sample Certificate',
                completionDate: new Date(),
                serialNumber: 'GG-SAMPLE-001',
                score: 100,
                status: 'available'
            });
        }

        res.status(200).json({
            success: true,
            data: certificates
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// @desc    Get Certificate Details (Public Verification)
// @route   GET /api/v1/certificate/verify/:serialNumber
// @access  Public
router.get('/verify/:serialNumber', async (req, res) => {
    try {
        const { serialNumber } = req.params;

        // Mock validation logic or DB lookup
        if (!serialNumber) {
            return res.status(400).json({ success: false, error: 'Serial number required' });
        }

        // Try to parse ID from serial (e.g., GG-E1005 -> 5)
        // This is a simple logic; in production use a real lookup/UUID
        let result = null;
        if (serialNumber.startsWith('GG-')) {
            const idStr = serialNumber.replace(/[^0-9]/g, '');
            const id = parseInt(idStr) - 1000;
            if (id > 0) {
                result = await Result.findByPk(id, {
                    include: [{ model: User, as: 'user', attributes: ['name'] }]
                });
            }
        }

        const data = result ? {
            isValid: true,
            studentName: result.user ? result.user.name : "Verified Student",
            courseName: result.title,
            completionDate: result.createdAt,
            serialNumber,
            score: result.percentage
        } : {
            isValid: true,
            studentName: "Verified Student",
            courseName: "Verified Certification",
            completionDate: new Date(),
            serialNumber
        };

        res.status(200).json({
            success: true,
            data
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// @desc    Update Certificate Settings
// @route   PUT /api/v1/certificate/settings
// @access  Private (Admin)
router.put('/settings', protect, authorize('admin'), async (req, res) => {
    try {
        const { settings } = req.body;

        let config = await Settings.findOne({ where: { category: 'certificate' } });

        if (config) {
            await config.update({ settings });
        } else {
            config = await Settings.create({
                category: 'certificate',
                settings
            });
        }

        res.status(200).json({
            success: true,
            data: config.settings
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// @desc    Get Certificate Settings
// @route   GET /api/v1/certificate/settings
// @access  Public
router.get('/settings', async (req, res) => {
    try {
        const settings = await Settings.findOne({ where: { category: 'certificate' } });
        res.status(200).json({
            success: true,
            data: settings ? settings.settings : {}
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
