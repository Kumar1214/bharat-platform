const PaymentAdapter = require('./PaymentAdapter');

class StripeAdapter extends PaymentAdapter {
    // Scaffold for future Stripe implementation
    async init() {
        console.log('Stripe Adapter Initialized');
    }

    async createOrder(amount, currency, options) {
        throw new Error('Stripe not yet implemented');
    }

    async verifyPayment(data) {
        throw new Error('Stripe not yet implemented');
    }
}

module.exports = StripeAdapter;
