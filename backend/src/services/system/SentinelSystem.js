const os = require('os');
const cron = require('node-cron');
const { sequelize } = require('../../shared/config/database');
const SentinelAlert = require('../../modules/admin/Sentinel');
const Notification = require('../../modules/notifications/Notification');
const User = require('../../modules/identity/User');
const sendEmail = require('../../utils/sendEmail');
const logger = require('../../utils/logger');
const axios = require('axios');

class SentinelSystem {

    /**
     * Initialize Cron Job (Runs every minute)
     */
    static init() {
        console.log('[SENTINEL] Initializing Automatic System Monitoring (Every 60s)...');
        // Schedule task to run every minute
        cron.schedule('* * * * *', async () => {
            try {
                logger.info('[SENTINEL] Auto-Run Started');
                await SentinelSystem.runChecks();
            } catch (error) {
                logger.error(`[SENTINEL] Auto-Run Failed: ${error.message}`);
            }
        });
    }

    /**
     * Run all system checks and log alerts if anomalies found.
     * @returns {Promise<Object>} Summary of checks
     */
    static async runChecks() {
        const results = {
            database: await this.checkDatabase(),
            system: await this.checkSystemResources(),
            api: await this.checkApiHealth()
        };

        return results;
    }

    /**
     * Check Database Latency
     */
    static async checkDatabase() {
        const start = Date.now();
        try {
            await sequelize.query('SELECT 1');
            const latency = Date.now() - start;

            if (latency > 200) { // Threshold: 200ms
                await this.createAlert('warning', 'database', 'High Database Latency', `Query took ${latency}ms`);
            }
            return { status: 'ok', latency };
        } catch (error) {
            await this.createAlert('error', 'database', 'Database Connection Failed', error.message);
            return { status: 'error', error: error.message };
        }
    }

    /**
     * Check CPU & Memory
     */
    static async checkSystemResources() {
        try {
            const freeMem = os.freemem();
            const totalMem = os.totalmem();
            const usedMemPercentage = ((totalMem - freeMem) / totalMem) * 100;

            // CPU Load (1 min avg) - Normalized by core count isn't standard in Node os.loadavg() directly, 
            // but effectively load > cores means backlog.
            const cpus = os.cpus().length;
            const loadAvg = os.loadavg()[0];

            if (usedMemPercentage > 90) {
                await this.createAlert('warning', 'system', 'High Memory Usage', `Memory at ${usedMemPercentage.toFixed(1)}%`);
            }

            if (loadAvg > cpus) {
                await this.createAlert('warning', 'system', 'High CPU Load', `Load ${loadAvg.toFixed(2)} exceeds ${cpus} cores`);
            }

            return { status: 'ok', memory: usedMemPercentage, cpu: loadAvg };
        } catch (error) {
            logger.error(`Sentinel System Check Error: ${error.message}`);
            return { status: 'error', error: error.message };
        }
    }

    /**
     * Check Internal API Health
     */
    static async checkApiHealth() {
        try {
            // Assuming running locally on configured port or default 5001
            const port = process.env.PORT || 5001;
            const url = `http://127.0.0.1:${port}/api/health`;

            const start = Date.now();
            const response = await axios.get(url, { timeout: 5000 });
            const duration = Date.now() - start;

            if (response.status !== 200) {
                await this.createAlert('error', 'api', 'API Health Check Failed', `Status: ${response.status}`);
            } else if (duration > 2000) {
                await this.createAlert('warning', 'api', 'Slow API Response', `Health check took ${duration}ms`);
            }

            return { status: 'ok', duration };
        } catch (error) {
            // Only alert if this is persistent or critical; for now, warn
            await this.createAlert('warning', 'api', 'API Unreachable', error.message);
            return { status: 'error', error: error.message };
        }
    }

    /**
     * Create Alert in DB, Send Email, and Create Dashboard Notification
     */
    static async createAlert(type, source, title, message) {
        try {
            // 1. Save to Sentinel Alerts Log
            await SentinelAlert.create({
                type,
                source,
                title,
                message,
                data: { timestamp: new Date() },
                isRead: false
            });
            logger.info(`[SENTINEL] ${type.toUpperCase()} - ${title}: ${message}`);

            // 2. Fetch Admin Users
            const admins = await User.findAll({ where: { role: 'admin' } });

            // 3. Notify Admins (Email + Dashboard Notification)
            for (const admin of admins) {
                // Dashboard Notification
                await Notification.create({
                    recipient: admin.id,
                    message: `Sentinel Alert: ${title}`,
                    type: type, // 'warning' or 'error'
                    data: { source, message },
                    read: false
                });

                // Send Email for Errors or Critical Warnings
                if (type === 'error' || type === 'warning') {
                    const emailContent = `
                        <h3>Shunya Sentinel Alert</h3>
                        <p><strong>Type:</strong> ${type.toUpperCase()}</p>
                        <p><strong>Source:</strong> ${source}</p>
                        <p><strong>Message:</strong> ${message}</p>
                        <p>Time: ${new Date().toLocaleString()}</p>
                    `;

                    try {
                        await sendEmail({
                            email: admin.email,
                            subject: `[Sentinel] ${title}`,
                            html: emailContent
                        });
                    } catch (emailErr) {
                        logger.error(`Failed to send Sentinel email to ${admin.email}: ${emailErr.message}`);
                    }
                }
            }

        } catch (err) {
            console.error('Failed to process Sentinel alert:', err);
        }
    }
}

module.exports = SentinelSystem;
