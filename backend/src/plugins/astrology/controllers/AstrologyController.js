const AstrologyService = require('../services/AstrologyService');

class AstrologyController {
    async getKundali(req, res) {
        try {
            const { date, time, latitude, longitude } = req.query;
            if (!date || !time || !latitude || !longitude) {
                return res.status(400).json({ success: false, message: 'Missing required parameters' });
            }

            const kundali = await AstrologyService.calculateKundali({
                date,
                time,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude)
            });

            res.json({ success: true, data: kundali });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getHoroscope(req, res) {
        try {
            const { sign } = req.query;
            if (!sign) {
                return res.status(400).json({ success: false, message: 'Zodiac sign is required' });
            }

            const horoscope = await AstrologyService.getHoroscope(sign);
            res.json({ success: true, data: horoscope });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getPanchang(req, res) {
        try {
            const { date, latitude, longitude } = req.query;
            // Default to Delhi coordinates if not provided
            const lat = latitude ? parseFloat(latitude) : 28.6139;
            const lon = longitude ? parseFloat(longitude) : 77.2090;
            const targetDate = date || new Date().toISOString().split('T')[0];

            const panchang = await AstrologyService.calculatePanchang(targetDate, lat, lon);
            res.json({ success: true, data: panchang });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getAstrologers(req, res) {
        try {
            // In a real scenario, this would query the database
            // For now, it might return demo data or query the Astrologer model
            const Astrologer = require('../../../modules/identity/Astrologer');
            const User = require('../../../modules/identity/User');

            const astrologers = await Astrologer.findAll({
                include: [{ model: User, attributes: ['name', 'email'] }],
                where: { isVerified: true }
            });

            res.json({ success: true, data: astrologers });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    async updateConsultationStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            // In a real scenario, this would query the database to update the consultation
            // For now, we mock a successful update for the frontend
            const Appointment = require('../../../modules/marketplace/Appointment');
            const appointment = await Appointment.findByPk(id);
            
            if (appointment) {
                await appointment.update({ status });
                res.json({ success: true, message: 'Status updated successfully', data: appointment });
            } else {
                res.status(404).json({ success: false, message: 'Consultation appointment not found' });
            }
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new AstrologyController();
