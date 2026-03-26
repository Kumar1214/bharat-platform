import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Gift, CheckCircle, ArrowRight, Shield, Users,
    TrendingUp, IndianRupee, Star, Loader2, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { affiliateService } from '../services/api';

// Benefit Card Component
const BenefitCard = ({ icon: Icon, title, description }) => (
    <div className="flex items-start gap-4 p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border-light)]">
        <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30">
            <Icon size={24} />
        </div>
        <div>
            <h3 className="font-bold text-[var(--color-text-main)] mb-1">{title}</h3>
            <p className="text-sm text-[var(--color-text-muted)]">{description}</p>
        </div>
    </div>
);

const AffiliateApply = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const isAuthenticated = !!user;

    const [loading, setLoading] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(true);
    const [existingAffiliate, setExistingAffiliate] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        commissionRate: 10,
        commissionType: 'percentage',
        termsAccepted: false,
        paymentMethod: 'upi'
    });

    // UPI Details
    const [upiDetails, setUpiDetails] = useState({
        upiId: '',
        upiName: ''
    });

    useEffect(() => {
        checkAffiliateStatus();
    }, []);

    const checkAffiliateStatus = async () => {
        try {
            setCheckingStatus(true);
            const response = await affiliateService.getDashboard();
            if (response.data.success) {
                setExistingAffiliate(response.data.data);
            }
        } catch (err) {
            // User doesn't have affiliate account yet - that's expected
            console.log('User is not an affiliate yet');
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleUpiChange = (e) => {
        const { name, value } = e.target;
        setUpiDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!formData.termsAccepted) {
            setError('Please accept the terms and conditions');
            return;
        }

        if (formData.paymentMethod === 'upi' && !upiDetails.upiId) {
            setError('Please enter your UPI ID');
            return;
        }

        try {
            setLoading(true);

            // Apply for affiliate
            const response = await affiliateService.applyForAffiliate({
                commissionRate: formData.commissionRate,
                commissionType: formData.commissionType,
                termsAccepted: formData.termsAccepted,
                paymentMethod: formData.paymentMethod,
                paymentDetails: formData.paymentMethod === 'upi' ? upiDetails : {}
            });

            if (response.data.success) {
                setSuccess('Application submitted successfully! You will be notified once approved.');
                setTimeout(() => {
                    navigate('/affiliate/dashboard');
                }, 2000);
            }
        } catch (err) {
            setError(err.message || 'Failed to submit application. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // If user is already an affiliate, show their status
    if (checkingStatus || authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-main)]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin text-orange-500" size={40} />
                    <p className="text-[var(--color-text-muted)]">Loading...</p>
                </div>
            </div>
        );
    }

    if (existingAffiliate) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-main)] py-12">
                <div className="container">
                    <div className="max-w-2xl mx-auto text-center">
                        <div className="inline-flex items-center justify-center p-4 rounded-full bg-green-100 text-green-600 mb-6">
                            <CheckCircle size={48} />
                        </div>
                        <h1 className="text-3xl font-black text-[var(--color-text-main)] mb-4">
                            You're Already an Affiliate!
                        </h1>
                        <p className="text-lg text-[var(--color-text-muted)] mb-8">
                            Your affiliate code: <span className="font-mono font-bold text-orange-500">{existingAffiliate.affiliate?.affiliateCode}</span>
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => navigate('/affiliate/dashboard')}
                                className="px-6 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors"
                            >
                                Go to Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/affiliate/profile')}
                                className="px-6 py-3 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] text-[var(--color-text-main)] font-bold rounded-xl hover:bg-[var(--color-bg-input)] transition-colors"
                            >
                                Manage Profile
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--color-bg-main)]">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-red-600 to-pink-600 py-20">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iLjEiLz48L2c+PC9zdmc+')] opacity-30"></div>
                <div className="container relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-semibold mb-6">
                            <Gift size={18} />
                            Earn Money by Sharing
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-6">
                            Become a Bharat Affiliate
                        </h1>
                        <p className="text-xl text-white/90 mb-8">
                            Share our courses, products, and content with your network and earn up to 15% commission on every sale!
                        </p>
                        {isAuthenticated ? (
                            <a
                                href="#apply"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-orange-600 font-bold rounded-xl hover:bg-gray-100 transition-colors"
                            >
                                Apply Now <ArrowRight size={20} />
                            </a>
                        ) : (
                            <button
                                onClick={() => navigate('/login?redirect=/affiliate/apply')}
                                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-orange-600 font-bold rounded-xl hover:bg-gray-100 transition-colors"
                            >
                                Login to Apply <ArrowRight size={20} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Benefits Section */}
            <div className="py-16 bg-[var(--color-bg-main)]">
                <div className="container">
                    <h2 className="text-2xl font-black text-center text-[var(--color-text-main)] mb-10">
                        Why Become an Affiliate?
                    </h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        <BenefitCard
                            icon={IndianRupee}
                            title="Earn Up to 15%"
                            description="Get competitive commission on every successful referral"
                        />
                        <BenefitCard
                            icon={TrendingUp}
                            title="Track Performance"
                            description="Real-time dashboard to monitor your clicks and earnings"
                        />
                        <BenefitCard
                            icon={Shield}
                            title="Secure Payments"
                            description="Get paid via UPI, Bank Transfer, or Wallet"
                        />
                        <BenefitCard
                            icon={Users}
                            title="Grow Network"
                            description="Build your audience and increase your earnings"
                        />
                        <BenefitCard
                            icon={Star}
                            title="Top Perks"
                            description="Unlock higher rates as you perform better"
                        />
                        <BenefitCard
                            icon={Gift}
                            title="Exclusive Offers"
                            description="Access to special promotions and bonus campaigns"
                        />
                    </div>
                </div>
            </div>

            {/* Application Form */}
            <div id="apply" className="py-16 bg-[var(--color-bg-input)]">
                <div className="container">
                    <div className="max-w-xl mx-auto">
                        <div className="bg-[var(--color-bg-card)] rounded-3xl border border-[var(--color-border-light)] p-8 shadow-xl">
                            <h2 className="text-2xl font-black text-[var(--color-text-main)] mb-6">
                                Apply Now
                            </h2>

                            {error && (
                                <div className="flex items-center gap-2 p-4 mb-6 rounded-xl bg-red-50 text-red-600 border border-red-200">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="flex items-center gap-2 p-4 mb-6 rounded-xl bg-green-50 text-green-600 border border-green-200">
                                    <CheckCircle size={20} />
                                    <span>{success}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Payment Method */}
                                <div>
                                    <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-3">
                                        Preferred Payment Method *
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['upi', 'bank_transfer', 'paytm'].map((method) => (
                                            <button
                                                key={method}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method }))}
                                                className={`p-3 rounded-xl border-2 text-center transition-all ${formData.paymentMethod === method
                                                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                                                    : 'border-[var(--color-border-light)] text-[var(--color-text-muted)] hover:border-gray-300'
                                                    }`}
                                            >
                                                <span className="font-semibold capitalize">{method.replace('_', ' ')}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* UPI Details */}
                                {formData.paymentMethod === 'upi' && (
                                    <div className="space-y-4 p-4 rounded-xl bg-gray-50">
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                UPI ID *
                                            </label>
                                            <input
                                                type="text"
                                                name="upiId"
                                                value={upiDetails.upiId}
                                                onChange={handleUpiChange}
                                                placeholder="yourname@upi"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Name on UPI
                                            </label>
                                            <input
                                                type="text"
                                                name="upiName"
                                                value={upiDetails.upiName}
                                                onChange={handleUpiChange}
                                                placeholder="Your Name"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Bank Transfer Details */}
                                {formData.paymentMethod === 'bank_transfer' && (
                                    <div className="space-y-4 p-4 rounded-xl bg-gray-50">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                    Bank Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="bankName"
                                                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                    Account Number
                                                </label>
                                                <input
                                                    type="text"
                                                    name="bankAccountNumber"
                                                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                    IFSC Code
                                                </label>
                                                <input
                                                    type="text"
                                                    name="bankIfscCode"
                                                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                    Account Holder Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="bankAccountName"
                                                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-main)] focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Terms */}
                                <div className="flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        name="termsAccepted"
                                        id="termsAccepted"
                                        checked={formData.termsAccepted}
                                        onChange={handleInputChange}
                                        className="mt-1 w-5 h-5 rounded border-2 border-gray-300 text-orange-500 focus:ring-orange-500"
                                    />
                                    <label htmlFor="termsAccepted" className="text-sm text-[var(--color-text-muted)]">
                                        I agree to the <a href="/terms" className="text-orange-500 underline">Terms & Conditions</a> and <a href="/privacy" className="text-orange-500 underline">Privacy Policy</a>. I understand that I will receive a commission for every successful referral.
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="animate-spin" size={20} />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            Submit Application <ArrowRight size={20} />
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AffiliateApply;
