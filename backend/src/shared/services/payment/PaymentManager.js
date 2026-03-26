const RazorpayAdapter = require('./adapters/RazorpayAdapter');
const StripeAdapter = require('./adapters/StripeAdapter');

class PaymentManager {
    constructor() {
        this.drivers = {};
        this.defaultDriver = process.env.PAYMENT_DRIVER || 'razorpay';
    }

    async initialize() {
        // Load credentials from database dynamically
        const credentialsLoader = require('../../../services/credentialsLoader');

        const razorpayKeyId = await credentialsLoader.get('RAZORPAY_KEY_ID');
        const razorpayKeySecret = await credentialsLoader.get('RAZORPAY_KEY_SECRET');

        // Register Razorpay driver if credentials available
        if (razorpayKeyId && razorpayKeySecret) {
            this.registerDriver('razorpay', new RazorpayAdapter({
                keyId: razorpayKeyId,
                keySecret: razorpayKeySecret
            }));
        }

        // Register Stripe driver if configured
        const stripeSecretKey = await credentialsLoader.get('STRIPE_SECRET_KEY');
        if (stripeSecretKey) {
            this.registerDriver('stripe', new StripeAdapter({
                secretKey: stripeSecretKey
            }));
        }
    }

    registerDriver(name, driverInstance) {
        this.drivers[name] = driverInstance;
    }

    getDriver(name) {
        const driverName = name || this.defaultDriver;
        const driver = this.drivers[driverName];
        if (!driver) {
            throw new Error(`Payment driver '${driverName}' not found`);
        }
        return driver;
    }

    async createOrder(amount, currency, options = {}, driverName = null) {
        return this.getDriver(driverName).createOrder(amount, currency, options);
    }

    async verifyPayment(data, driverName = null) {
        return this.getDriver(driverName).verifyPayment(data);
    }
}

// Singleton instance
module.exports = new PaymentManager();
