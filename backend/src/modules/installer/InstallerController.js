const InstallerService = require('./InstallerService');

exports.checkRequirements = async (req, res) => {
    try {
        const result = InstallerService.checkRequirements();
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.validateDatabase = async (req, res) => {
    try {
        const { host, port, user, password, database } = req.body;
        if (!host || !user || !database) {
            return res.status(400).json({ success: false, message: 'Missing required credentials' });
        }

        const result = await InstallerService.validateDatabase({ host, port, user, password, database });
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.setupDatabase = async (req, res) => {
    try {
        // This process might take time, increase timeout if possible
        const { host, port, user, password, database } = req.body;

        // 1. Setup Schema (Sync)
        const syncResult = await InstallerService.setupDatabase({ host, port, user, password, database });

        // 2. Seed Data
        const seedResult = await InstallerService.seedData();

        res.status(200).json({
            success: true,
            message: 'System installed successfully!',
            details: {
                sync: syncResult,
                seed: seedResult
            }
        });
    } catch (error) {
        console.error('Installation Failed:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password required' });
        }

        const result = await InstallerService.createAdmin({ name, email, password });
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
