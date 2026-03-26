const express = require('express');
const router = express.Router();
const InstallerController = require('./InstallerController');

// Ensure installer is only accessible if NOT installed (middleware to be added later if needed)

router.get('/requirements', InstallerController.checkRequirements);
router.post('/validate-db', InstallerController.validateDatabase);
router.post('/setup', InstallerController.setupDatabase); // Helper for Sync + Seed
router.post('/create-admin', InstallerController.createAdmin);

module.exports = router;
