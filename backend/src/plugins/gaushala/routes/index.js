// Gaushala Plugin - Main Routes
const express = require('express');
const router = express.Router();

// Import controllers
const CowController = require('../controllers/CowController');
const GaushalaController = require('../controllers/GaushalaController');
const AdoptionController = require('../controllers/AdoptionController');
const DonationController = require('../controllers/DonationController');

// Middleware
const { auth, requireRole: role } = require('../../../shared/middleware/auth');

// ============================================
// PUBLIC ROUTES 
// ============================================

// Browse all gaushalas
router.get('/', GaushalaController.getAll);
router.get('/:id', GaushalaController.getById);

// Cows
router.get('/cows/all', CowController.list);
router.get('/cows/:id', CowController.getById);

// Browse cows available for adoption
router.get('/cows', CowController.list);
router.get('/cows/:id', CowController.getById);

// ============================================
// USER ROUTES (Auth required)
// ============================================

// Adoptions
router.post('/adopt/:cowId', auth, AdoptionController.create);
router.get('/my-adoptions', auth, AdoptionController.getMyAdoptions);
// router.get('/adoptions/:id', auth, AdoptionController.getById); // Method missing in controller // Temporarily disabling as method is missing in controller

// Donations
router.post('/donate', auth, DonationController.create);
router.get('/my-donations', auth, DonationController.getMyDonations);
// router.get('/donations/:id', auth, DonationController.getById); // Temporarily disabling as method is missing in controller

// 80G Certificate
router.get('/certificate-80g/:id', auth, DonationController.download80G);

// ============================================
// GAUSHALA OWNER ROUTES
// ============================================

// Dashboard
router.get('/owner/dashboard', auth, role('gaushala_owner'), GaushalaController.getStats);

// Cow Management
router.post('/owner/cows', auth, role('gaushala_owner'), CowController.create);
router.put('/owner/cows/:id', auth, role('gaushala_owner'), CowController.update);
router.delete('/owner/cows/:id', auth, role('gaushala_owner'), CowController.delete);

// Adoption Management
router.get('/owner/adoptions', auth, role('gaushala_owner'), AdoptionController.getAll);
router.put('/owner/adoptions/:id/approve', auth, role('gaushala_owner'), AdoptionController.approve);
router.put('/owner/adoptions/:id/reject', auth, role('gaushala_owner'), AdoptionController.reject);

// Donation Management
router.get('/owner/donations', auth, role('gaushala_owner'), DonationController.getAll);

// ============================================
// ADMIN ROUTES
// ============================================

// Gaushala Management
router.post('/admin/gaushalas', auth, role('admin'), GaushalaController.create);
router.put('/admin/gaushalas/:id', auth, role('admin'), GaushalaController.update);
router.put('/admin/gaushalas/:id/verify', auth, role('admin'), GaushalaController.verify);
router.delete('/admin/gaushalas/:id', auth, role('admin'), GaushalaController.delete);

module.exports = router;
