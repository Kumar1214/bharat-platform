const PayoutStatus = {
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    APPROVED_SECURITY: 'APPROVED_SECURITY',
    APPROVED_FINANCE: 'APPROVED_FINANCE',
    READY_FOR_PAYOUT: 'READY_FOR_PAYOUT',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED'
};

class PayoutWorkflow {
    /**
     * @desc    Approve a payout (Three-person approval)
     * @param   {object} payout - Sequelize Payout instance
     * @param   {string} approverRole - 'SECURITY', 'FINANCE', or 'ADMIN'
     * @returns {object} updated payout instance
     */
    static async approve(payout, approverRole) {
        // SECURITY CRITICAL: Multi-user approval workflow
        const approvals = { ...payout.approvals };
        const auditLog = [...(payout.auditLog || [])];

        auditLog.push(`Approved by ${approverRole} at ${new Date().toISOString()}`);

        switch (approverRole) {
            case 'SECURITY':
                approvals.security = true;
                if (payout.status === PayoutStatus.PENDING_APPROVAL) {
                    payout.status = PayoutStatus.APPROVED_SECURITY;
                }
                break;
            case 'FINANCE':
                approvals.finance = true;
                if (payout.status === PayoutStatus.APPROVED_SECURITY) {
                    payout.status = PayoutStatus.APPROVED_FINANCE;
                }
                break;
            case 'ADMIN':
                approvals.admin = true;
                break;
        }

        payout.approvals = approvals;
        payout.auditLog = auditLog;

        // Three-person approval logic
        if (approvals.security && approvals.finance && approvals.admin) {
            payout.status = PayoutStatus.READY_FOR_PAYOUT;
            auditLog.push(`Payout ${payout.id} is READY for processing.`);
        }

        // Notify appropriate parties
        if (payout.id) {
            this.notifyApprovers(payout.id).catch(err => console.error(err));
        }

        return payout;
    }

    static async notifyApprovers(payoutId) {
        console.log(`[Notification] Alerting Security, Finance, and Admin for Payout ${payoutId}`);
    }
}

module.exports = { PayoutWorkflow, PayoutStatus };
