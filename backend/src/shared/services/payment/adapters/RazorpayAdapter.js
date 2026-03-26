const PaymentAdapter = require('./PaymentAdapter');
const Razorpay = require('razorpay');
const crypto = require('crypto');

class RazorpayAdapter extends PaymentAdapter {
    constructor(config) {
        super(config);
        this.client = new Razorpay({
            key_id: config.keyId,
            key_secret: config.keySecret
        });
    }

    async init() {
        // Razorpay SDK initializes in constructor
        return true;
    }

    async createOrder(amount, currency = 'INR', options = {}) {
        const orderOptions = {
            amount: Math.round(amount), // Razorpay expects integer (paisa)
            currency: currency,
            receipt: options.receipt || `order_${Date.now()}`,
            notes: options.notes || {}
        };

        try {
            const order = await this.client.orders.create(orderOptions);
            return order;
        } catch (error) {
            console.error('Razorpay Request Failed:', error);
            throw new Error('Payment Provider Error: ' + (error.error ? error.error.description : error.message));
        }
    }

    async verifyPayment(data) {
        const { orderId, paymentId, signature } = data;

        if (!orderId || !paymentId || !signature) {
            throw new Error('Missing verification data');
        }

        const body = orderId + "|" + paymentId;
        const expectedSignature = crypto
            .createHmac('sha256', this.config.keySecret)
            .update(body.toString())
            .digest('hex');

        return expectedSignature === signature;
    }
}

module.exports = RazorpayAdapter;
