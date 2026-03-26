const express = require('express');
const router = express.Router();
const { protect, authorize, optionalAuth } = require('../../shared/middleware/protect');
const Astrologer = require('../identity/Astrologer');
const User = require('../identity/User');
const Appointment = require('../marketplace/Appointment');
const UserActivity = require('../admin/UserActivity');
const UserAstrologyProfile = require('./UserAstrologyProfile');
const panchangService = require('../content/services/panchangService');
const { Op } = require('sequelize');

// ========== USER ASTROLOGY PROFILE ROUTES ==========

// Protected: Get My Astrology Profile
router.get('/profile/me', protect, async (req, res) => {
    try {
        let profile = await UserAstrologyProfile.findOne({
            where: { userId: req.user.id }
        });

        // Create default profile if doesn't exist
        if (!profile) {
            profile = await UserAstrologyProfile.create({
                userId: req.user.id
            });
        }

        res.json({ success: true, data: profile });
    } catch (error) {
        console.error('Get Astrology Profile Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Protected: Update My Astrology Profile
router.put('/profile/me', protect, async (req, res) => {
    try {
        const {
            dateOfBirth,
            timeOfBirth,
            placeOfBirth,
            latitude,
            longitude,
            timezone,
            preferredLanguage,
            notificationPreferences
        } = req.body;

        let profile = await UserAstrologyProfile.findOne({
            where: { userId: req.user.id }
        });

        const updateData = {
            dateOfBirth,
            timeOfBirth,
            placeOfBirth,
            latitude,
            longitude,
            timezone,
            preferredLanguage,
            notificationPreferences
        };

        // Calculate astrological data if birth details provided
        if (dateOfBirth && timeOfBirth && latitude && longitude) {
            try {
                const kundaliService = require('./services/kundaliService');
                const chartData = await kundaliService.generateKundali({
                    dateOfBirth,
                    timeOfBirth,
                    latitude,
                    longitude,
                    timezone: timezone || 'Asia/Kolkata'
                });

                // Extract calculated signs
                updateData.sunSign = chartData.sunSign;
                updateData.moonSign = chartData.moonSign;
                updateData.ascendant = chartData.ascendant;
                updateData.nakshatra = chartData.nakshatra;
            } catch (calcError) {
                console.error('Astrological calculation error:', calcError);
                // Continue with update even if calculation fails
            }
        }

        if (profile) {
            profile = await profile.update(updateData);
        } else {
            profile = await UserAstrologyProfile.create({
                userId: req.user.id,
                ...updateData
            });
        }

        res.json({
            success: true,
            message: 'Astrology profile updated successfully',
            data: profile
        });
    } catch (error) {
        console.error('Update Astrology Profile Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Protected: Add Favorite Astrologer
router.post('/profile/favorites/:astrologerId', protect, async (req, res) => {
    try {
        const { astrologerId } = req.params;

        let profile = await UserAstrologyProfile.findOne({
            where: { userId: req.user.id }
        });

        if (!profile) {
            profile = await UserAstrologyProfile.create({
                userId: req.user.id,
                favoriteAstrologers: [parseInt(astrologerId)]
            });
        } else {
            const favorites = profile.favoriteAstrologers || [];
            if (!favorites.includes(parseInt(astrologerId))) {
                favorites.push(parseInt(astrologerId));
                await profile.update({ favoriteAstrologers: favorites });
            }
        }

        res.json({
            success: true,
            message: 'Astrologer added to favorites',
            data: profile
        });
    } catch (error) {
        console.error('Add Favorite Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Protected: Remove Favorite Astrologer
router.delete('/profile/favorites/:astrologerId', protect, async (req, res) => {
    try {
        const { astrologerId } = req.params;

        const profile = await UserAstrologyProfile.findOne({
            where: { userId: req.user.id }
        });

        if (profile) {
            const favorites = (profile.favoriteAstrologers || []).filter(
                id => id !== parseInt(astrologerId)
            );
            await profile.update({ favoriteAstrologers: favorites });
        }

        res.json({
            success: true,
            message: 'Astrologer removed from favorites'
        });
    } catch (error) {
        console.error('Remove Favorite Error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Public: Get Daily Panchang
router.get('/panchang/today', optionalAuth, async (req, res) => {
    try {
        const { date = new Date(), lat = 28.6139, lon = 77.2090 } = req.query; // Default to Delhi

        // Log Activity
        const userId = req.user ? req.user.id : null;
        UserActivity.create({
            userId,
            route: '/api/astrology/panchang/today',
            method: 'GET',
            location: { latitude: lat, longitude: lon }, // Target location
            ipAddress: req.ip,
            userAgent: req.get('User-Agent') || 'Unknown',
            duration: 0
        }).catch(err => console.error('Failed to log panchang activity:', err));

        const data = await panchangService.getDailyPanchang(date, lat, lon);
        res.json({ success: true, data });
    } catch (error) {
        console.error('Panchang API Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Public: List Astrologers
router.get('/astrologers', async (req, res) => {
    try {
        const { specialization } = req.query;
        // In real app, filter JSON array
        const where = {};

        const astrologers = await Astrologer.findAll({
            include: [{
                model: User,
                attributes: ['name', 'profilePicture', 'id']
            }],
            where
        });

        res.json({ success: true, data: astrologers });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Protected: Get My Astrologer Profile (For Astrologers)
router.get('/astrologers/me', protect, authorize('astrologer'), async (req, res) => {
    try {
        const profile = await Astrologer.findOne({ where: { userId: req.user.id } });
        res.json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Protected: Create/Update Astrologer Profile
router.put('/astrologers/me', protect, authorize('astrologer'), async (req, res) => {
    try {
        const { bio, specialization, experience, consultationFee, languages } = req.body;

        let profile = await Astrologer.findOne({ where: { userId: req.user.id } });

        if (profile) {
            profile = await profile.update({ bio, specialization, experience, consultationFee, languages });
        } else {
            profile = await Astrologer.create({
                userId: req.user.id,
                bio, specialization, experience, consultationFee, languages
            });
        }

        res.json({ success: true, data: profile });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Protected: Book Appointment
router.post('/appointments', protect, async (req, res) => {
    try {
        const { astrologerId, slotTime, notes } = req.body;

        const appointment = await Appointment.create({
            userId: req.user.id,
            astrologerId,
            slotTime,
            notes,
            status: 'scheduled'
        });

        res.status(201).json({ success: true, data: appointment });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== KUNDALI (BIRTH CHART) ROUTES ==========

const Kundali = require('./Kundali');
const kundaliService = require('./services/kundaliService');

// Public: Generate Kundali
router.post('/kundali/generate', optionalAuth, async (req, res) => {
    try {
        const { name, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude, timezone } = req.body;

        // Validation
        if (!name || !dateOfBirth || !timeOfBirth || !latitude || !longitude) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, dateOfBirth, timeOfBirth, latitude, longitude'
            });
        }

        // Validate date format (YYYY-MM-DD)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(dateOfBirth)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format. Use YYYY-MM-DD'
            });
        }

        // Validate time format (HH:MM)
        const timeRegex = /^\d{2}:\d{2}$/;
        if (!timeRegex.test(timeOfBirth)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid time format. Use HH:MM (24-hour format)'
            });
        }

        // Validate coordinates
        const lat = parseFloat(latitude);
        const lon = parseFloat(longitude);
        if (isNaN(lat) || lat < -90 || lat > 90) {
            return res.status(400).json({
                success: false,
                message: 'Invalid latitude. Must be between -90 and 90'
            });
        }
        if (isNaN(lon) || lon < -180 || lon > 180) {
            return res.status(400).json({
                success: false,
                message: 'Invalid longitude. Must be between -180 and 180'
            });
        }

        // Generate Kundali
        const chartData = await kundaliService.generateKundali({
            dateOfBirth,
            timeOfBirth,
            latitude: lat,
            longitude: lon,
            timezone: timezone || 'Asia/Kolkata'
        });

        // Save to database
        const shareToken = kundaliService.generateShareToken();
        const kundali = await Kundali.create({
            userId: req.user ? req.user.id : null,
            name: name.trim(),
            gender: gender || 'male',
            birthData: {
                dateOfBirth,
                timeOfBirth,
                placeOfBirth: placeOfBirth || 'Unknown',
                latitude: lat,
                longitude: lon,
                timezone: timezone || 'Asia/Kolkata'
            },
            chartData,
            isPremium: false,
            shareToken
        });

        // Log activity
        UserActivity.create({
            userId: req.user ? req.user.id : null,
            route: '/api/astrology/kundali/generate',
            method: 'POST',
            ipAddress: req.ip,
            userAgent: req.get('User-Agent') || 'Unknown',
            duration: 0
        }).catch(err => console.error('Failed to log kundali activity:', err));

        res.status(201).json({
            success: true,
            message: 'Kundali generated successfully',
            data: {
                id: kundali.id,
                name: kundali.name,
                birthData: kundali.birthData,
                chartData: kundali.chartData,
                shareToken: kundali.shareToken,
                shareUrl: `${process.env.FRONTEND_URL || 'https://bharatworld.org'}/kundali/share/${shareToken}`
            }
        });
    } catch (error) {
        console.error('Kundali Generation Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate Kundali',
            error: error.message
        });
    }
});

// Protected: Kundali Matchmaking (Match two profiles)
router.post('/kundali/match', protect, async (req, res) => {
    try {
        const { maleBirthData, femaleBirthData } = req.body;

        if (!maleBirthData || !femaleBirthData) {
            return res.status(400).json({
                success: false,
                message: 'Both male and female birth data are required'
            });
        }

        // Generate full charts for both
        const maleChart = await kundaliService.generateKundali(maleBirthData);
        const femaleChart = await kundaliService.generateKundali(femaleBirthData);

        // Calculate Matchmaking
        const matchResult = await kundaliService.matchmaking(maleChart, femaleChart);

        res.json({
            success: true,
            data: {
                male: { name: maleBirthData.name, chart: maleChart },
                female: { name: femaleBirthData.name, chart: femaleChart },
                match: matchResult
            }
        });
    } catch (error) {
        console.error('Matchmaking API Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Protected: Get Detailed Dosha Report
router.post('/kundali/doshas', protect, async (req, res) => {
    try {
        const birthData = req.body;
        const chart = await kundaliService.generateKundali(birthData);
        const doshas = kundaliService.calculateDoshas(chart.planets, chart.planets.Moon.sign.index - 1);

        res.json({
            success: true,
            data: {
                chart,
                doshas
            }
        });
    } catch (error) {
        console.error('Dosha API Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Public: Get Kundali by Share Token
router.get('/kundali/share/:token', async (req, res) => {
    try {
        const { token } = req.params;

        const kundali = await Kundali.findOne({ where: { shareToken: token } });

        if (!kundali) {
            return res.status(404).json({
                success: false,
                message: 'Kundali not found'
            });
        }

        // Increment view count
        kundali.viewCount += 1;
        await kundali.save();

        res.json({
            success: true,
            data: {
                name: kundali.name,
                gender: kundali.gender,
                birthData: kundali.birthData,
                chartData: kundali.chartData,
                viewCount: kundali.viewCount,
                createdAt: kundali.createdAt
            }
        });
    } catch (error) {
        console.error('Kundali Fetch Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch Kundali',
            error: error.message
        });
    }
});

// Protected: Get My Kundalis
router.get('/kundali/my', protect, async (req, res) => {
    try {
        const kundalis = await Kundali.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'name', 'gender', 'birthData', 'shareToken', 'viewCount', 'createdAt']
        });

        res.json({
            success: true,
            count: kundalis.length,
            data: kundalis
        });
    } catch (error) {
        console.error('My Kundalis Fetch Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch your Kundalis',
            error: error.message
        });
    }
});

// Protected: Get Kundali by ID (with full chart data)
router.get('/kundali/:id', protect, async (req, res) => {
    try {
        const { id } = req.params;

        const kundali = await Kundali.findOne({
            where: {
                id,
                userId: req.user.id // Only owner can access
            }
        });

        if (!kundali) {
            return res.status(404).json({
                success: false,
                message: 'Kundali not found or access denied'
            });
        }

        res.json({
            success: true,
            data: kundali
        });
    } catch (error) {
        console.error('Kundali Fetch Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch Kundali',
            error: error.message
        });
    }
});

// Protected: Delete Kundali
router.delete('/kundali/:id', protect, async (req, res) => {
    try {
        const { id } = req.params;

        const kundali = await Kundali.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!kundali) {
            return res.status(404).json({
                success: false,
                message: 'Kundali not found or access denied'
            });
        }

        await kundali.destroy();

        res.json({
            success: true,
            message: 'Kundali deleted successfully'
        });
    } catch (error) {
        console.error('Kundali Delete Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete Kundali',
            error: error.message
        });
    }
});

module.exports = router;
