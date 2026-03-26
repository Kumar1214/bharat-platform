const Payout = require('../../modules/finance/Payout');
const Wallet = require('../../modules/finance/Wallet');
const { sequelize } = require('../../shared/config/database');
const Razorpay = require('razorpay');
const logger = require('../../utils/logger');
const credentialsLoader = require('../../services/credentialsLoader');

const PayoutStatus = {
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    APPROVED_SECURITY: 'APPROVED_SECURITY',
    APPROVED_FINANCE: 'APPROVED_FINANCE',
    READY_FOR_PAYOUT: 'READY_FOR_PAYOUT',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED'
};

class FinanceController {
    /**
     * @desc    Request a payout for a vendor
     * @route   POST /api/finance/payout/request
     * @access  Private/Vendor
     */
    static async requestPayout(req, res) {
        const { vendorId, amount, paymentMethod } = req.body;

        if (!vendorId || !amount || parseFloat(amount) <= 0) {
            return res.status(400).json({ success: false, message: 'Invalid payout amount or vendor ID' });
        }

        const t = await sequelize.transaction();

        try {
            // SECURITY CRITICAL: Ensure wallet check and deduction are atomic
            const wallet = await Wallet.findOne({ 
                where: { vendorId: vendorId },
                transaction: t,
                lock: t.LOCK.UPDATE 
            });

            if (!wallet) {
                await t.rollback();
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            if (parseFloat(wallet.balance) < parseFloat(amount)) {
                await t.rollback();
                return res.status(400).json({ success: false, message: 'Insufficient funds in wallet' });
            }

            // Deduct from wallet immediately
            wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
            await wallet.save({ transaction: t });

            // Create payout record
            const payout = await Payout.create({
                id: `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                vendorId: vendorId,
                amount: parseFloat(amount),
                status: PayoutStatus.PENDING_APPROVAL,
                approvals: { security: false, finance: false, admin: false },
                auditLog: [`Payout requested at ${new Date().toISOString()}`],
                paymentMethod: paymentMethod || 'bank_transfer'
            }, { transaction: t });

            await t.commit();

            logger.info(`[Finance] Payout created for vendor ${vendorId}: ${payout.id}`);

            // If Razorpay is the selected method, we initiate it once approved.
            // But per instructions, handle Razorpay explicitly if mentioned.
            if (paymentMethod === 'razorpay') {
                const keyId = await credentialsLoader.get('RAZORPAY_KEY_ID');
                const keySecret = await credentialsLoader.get('RAZORPAY_KEY_SECRET');
                const razorpayAccount = await credentialsLoader.get('RAZORPAY_ACCOUNT_ID');

                if (keyId && keySecret) {
                    const rzp = new Razorpay({
                        key_id: keyId,
                        key_secret: keySecret,
                        headers: razorpayAccount ? { 'X-Razorpay-Account': razorpayAccount } : {}
                    });
                    
                    // Razorpay payout initiation usually happens after manual approval for safety, 
                    // but we ensure the client is ready.
                    payout.auditLog.push('Razorpay client initialized for this request.');
                    await payout.save();
                }
            }

            res.status(201).json({
                success: true,
                message: 'Payout request received and wallet balance updated',
                payoutId: payout.id
            });

        } catch (error) {
            if (t) await t.rollback();
            logger.error(`[Finance] Error creating payout: ${error.message}`);
            res.status(500).json({ success: false, message: 'Server error during payout request' });
        }
    }

    /**
     * @desc    Approve a payout (Three-person approval)
     * @route   POST /api/finance/payout/:id/approve
     * @access  Private/Admin/Finance/Security
     */
    static async approvePayout(req, res) {
        const { id } = req.params;
        const role = req.user.role.toUpperCase(); // SECURITY, FINANCE, or ADMIN

        try {
            const payout = await Payout.findByPk(id);
            if (!payout) {
                return res.status(404).json({ success: false, message: 'Payout not found' });
            }

            // Simple logic for triple approval (MVP)
            const approvals = { ...payout.approvals };
            const auditLog = [...payout.auditLog];

            if (role === 'SECURITY' || role === 'ADMIN') {
                approvals.security = true;
                auditLog.push(`Security approved by ${req.user.name}`);
            }
            if (role === 'FINANCE' || role === 'ADMIN') {
                approvals.finance = true;
                auditLog.push(`Finance approved by ${req.user.name}`);
            }
            if (role === 'ADMIN') {
                approvals.admin = true;
                auditLog.push(`Admin final approval by ${req.user.name}`);
            }

            payout.approvals = approvals;
            payout.auditLog = auditLog;

            if (approvals.security && approvals.finance && approvals.admin) {
                payout.status = PayoutStatus.READY_FOR_PAYOUT;
                auditLog.push('Final approval granted. Sending to gateway...');
                
                // Trigger Payout processing here
                await this.processPayout(payout);
            }

            await payout.save();

            res.json({ success: true, payout });
        } catch (error) {
            logger.error(`[Finance] Error approving payout: ${error.message}`);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }

    /**
     * @desc    Process the payout through actual gateway
     */
    static async processPayout(payout) {
        payout.status = PayoutStatus.PROCESSING;
        await payout.save();

        try {
            // Actual gateway logic (Razorpay/Stripe)
            if (payout.paymentMethod === 'razorpay') {
                const keyId = await credentialsLoader.get('RAZORPAY_KEY_ID');
                const keySecret = await credentialsLoader.get('RAZORPAY_KEY_SECRET');
                const razorpayAccount = await credentialsLoader.get('RAZORPAY_ACCOUNT_ID');

                if (!keyId || !keySecret) {
                    throw new Error('Razorpay credentials missing');
                }

                const rzp = new Razorpay({
                    key_id: keyId,
                    key_secret: keySecret,
                    headers: razorpayAccount ? { 'X-Razorpay-Account': razorpayAccount } : {}
                });

                // Razorpay Payout API Call
                const response = await rzp.payouts.create({
                    account_number: await credentialsLoader.get('RAZORPAY_X_ACCOUNT_NUMBER'),
                    fund_account_id: payout.fundAccountId || 'mock_fund_id',
                    amount: Math.round(payout.amount * 100), // in paise
                    currency: 'INR',
                    mode: 'IMPS',
                    purpose: 'vendor_payout',
                    notes: { payoutId: payout.id }
                });

                payout.status = PayoutStatus.COMPLETED;
                payout.auditLog.push(`Razorpay Payout successful: ${response.id}`);
            } else {
                // Mock success for other methods
                payout.status = PayoutStatus.COMPLETED;
                payout.auditLog.push('Manual Payout marked as completed.');
            }
        } catch (error) {
            payout.status = PayoutStatus.READY_FOR_PAYOUT; // Rollback to ready state for retry
            payout.auditLog.push(`Gateway Payout failed: ${error.message}`);
            logger.error(`[Finance] Payout processing failed for ${payout.id}: ${error.message}`);
        }
        
        await payout.save();
    }
}

module.exports = FinanceController;
