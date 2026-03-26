class PaymentAdapter {
    constructor(config) {
        this.config = config;
    }

    /**
     * Initialize the provider (if needed)
     */
    async init() {
        throw new Error("Method 'init' must be implemented.");
    }

    /**
     * Create a payment order/intent
     * @param {number} amount - Amount in smallest currency unit (e.g., paisa/cents)
     * @param {string} currency - Currency code (INR, USD)
     * @param {Object} options - Additional metadata
     * @returns {Promise<Object>} - The provider's order object
     */
    async createOrder(amount, currency, options = {}) {
        throw new Error("Method 'createOrder' must be implemented.");
    }

    /**
     * Verify a payment signature/status
     * @param {Object} data - Verification data (orderId, paymentId, signature)
     * @returns {Promise<boolean>}
     */
    async verifyPayment(data) {
        throw new Error("Method 'verifyPayment' must be implemented.");
    }
}

module.exports = PaymentAdapter;
