const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../shared/middleware/protect');
const financeController = require('./finance.controller');
const payoutController = require('./payout.controller');
const walletController = require('./wallet.controller');

// All finance routes require authentication and admin authorization
router.use(protect);
router.use(authorize('admin'));

// Finance routes
router.get('/overview', financeController.getFinancialOverview);
router.get('/transactions', financeController.getTransactionHistory);
router.get('/reports', financeController.getFinancialReports);
router.get('/revenue', financeController.getRevenueStats);

// Payout routes
router.get('/payouts', payoutController.getAllPayouts);
router.get('/payouts/:id', payoutController.getPayoutById);
router.put('/payouts/:id/status', payoutController.updatePayoutStatus);
router.post('/payouts/process', payoutController.processPayouts);

// Wallet routes
router.get('/wallets', walletController.getAllWallets);
router.get('/wallets/:userId', walletController.getUserWallet);
router.post('/wallets/:userId/adjust', walletController.adjustWalletBalance);
router.get('/wallets/transactions', walletController.getWalletTransactions);

module.exports = router;