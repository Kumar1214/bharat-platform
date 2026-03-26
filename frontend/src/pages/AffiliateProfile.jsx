import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    User, CreditCard, DollarSign, Copy, CheckCircle, Loader2, 
    AlertCircle, ArrowUpRight, Wallet, Building2, Smartphone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { affiliateService } from '../services/api';

const AffiliateProfile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [affiliateData, setAffiliateData] = useState(null);
    const [payoutHistory, setPayoutHistory] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Payment Details Form
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [upiDetails, setUpiDetails] = useState({ upiId: '', upiName: '' });
    const [bankDetails, setBankDetails] = useState({
        bankName: '', bankAccountNumber: '', bankIfscCode: '', bankAccountName: ''
    });
    const [walletDetails, setWalletDetails] = useState({ walletPhone: '', walletType: 'paytm' });
    
    // Payout Request
    const [payoutAmount, setPayoutAmount] = useState('');
    const [requestingPayout, setRequestingPayout] = useState(false);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            setLoading(true);
            const [dashboardRes, payoutsRes] = await Promise.all([
                affiliateService.getDashboard(),
                affiliateService.getPayoutHistory()
            ]);

            if (dashboardRes.data.success) {
                setAffiliateData(dashboardRes.data.data);
                
                // Set payment method from existing data
                if (dashboardRes.data.data.affiliate?.paymentMethod) {
                    setPaymentMethod(dashboardRes.data.data.affiliate.paymentMethod);
                }
                if (dashboardRes.data.data.affiliate?.paymentDetails) {
                    const details = dashboardRes.data.data.affiliate.paymentDetails;
                    if (details.upiId) {
                        setUpiDetails({ upiId: details.upiId, upiName: details.upiName || '' });
                    }
                    if (details.bankName) {
                        setBankDetails({
                            bankName: details.bankName || '',
                            bankAccountNumber: details.bankAccountNumber || '',
                            bankIfscCode: details.bankIfscCode || '',
                            bankAccountName: details.bankAccountName || ''
                        });
                    }
                }
            }
            
            if (payoutsRes.data.success) {
                setPayoutHistory(payoutsRes.data.data || []);
            }
        } catch (err) {
            console.error('Failed to fetch profile:', err);
            setError('Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    const handleSavePaymentDetails = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        try {
            setSaving(true);
            
            const data = {
                paymentMethod,
                ...(paymentMethod === 'upi' && upiDetails),
                ...(paymentMethod === 'bank_transfer' && bankDetails),
                ...(paymentMethod === 'paytm' && walletDetails)
            };
            
            await affiliateService.updatePaymentDetails(data);
            
            setSuccess('Payment details saved successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message || 'Failed to save payment details');
        } finally {
            setSaving(false);
        }
    };

    const handleRequestPayout = async () => {
        setError('');
        
        const amount = parseFloat(payoutAmount);
        
        if (!amount || amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }
        
        const availableBalance = affiliateData?.stats?.availableForPayout || 0;
        if (amount > availableBalance) {
            setError(`Maximum payout is ₹${availableBalance}`);
            return;
        }

        const minPayout = affiliateData?.affiliate?.paymentThreshold || 100;
        if (amount < minPayout) {
            setError(`Minimum payout is ₹${minPayout}`);
            return;
        }

        try {
            setRequestingPayout(true);
            await affiliateService.requestPayout({
                amount,
                paymentMethod,
                ...(paymentMethod === 'upi' && upiDetails),
                ...(paymentMethod === 'bank_transfer' && bankDetails),
                ...(paymentMethod === 'paytm' && walletDetails)
            });
            
            setSuccess('Payout request submitted successfully!');
            setPayoutAmount('');
            fetchProfileData(); // Refresh data
        } catch (err) {
            setError(err.message || 'Failed to request payout');
        } finally {
            setRequestingPayout(false);
        }
    };

    const getStatusBadge = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-700',
            processing: 'bg-blue-100 text-blue-700',
            completed: 'bg-green-100 text-green-700',
            rejected: 'bg-red-100 text-red-700',
            failed: 'bg-red-100 text-red-700'
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100'}`}>
                {status}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-main)]">
                <Loader2 className="animate-spin text-orange-500" size={40} />
            </div>
        );
    }

    if (!affiliateData || !affiliateData.affiliate) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-main)] py-12">
                <div className="container">
                    <div className="max-w-2xl mx-auto text-center">
                        <h1 className="text-3xl font-black text-[var(--color-text-main)] mb-4">
                            No Affiliate Account
                        </h1>
                        <p className="text-lg text-[var(--color-text-muted)] mb-8">
                            You need to apply for the affiliate program first.
                        </p>
                        <button 
                            onClick={() => navigate('/affiliate/apply')}
                            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl"
                        >
                            Apply Now
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const { affiliate, stats } = affiliateData;

    return (
        <div className="min-h-screen bg-[var(--color-bg-main)] py-8">
            <div className="container">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-[var(--color-text-main)]">
                            Affiliate Profile
                        </h1>
                        <p className="text-[var(--color-text-muted)]">
                            Manage your payment details and request payouts
                        </p>
                    </div>
                    <button 
                        onClick={() => navigate('/affiliate/dashboard')}
                        className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-xl font-semibold text-[var(--color-text-main)]"
                    >
                        Back to Dashboard
                    </button>
                </div>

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

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Column - Payment Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Balance Card */}
                        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-white/80 text-sm">Available Balance</p>
                                    <p className="text-4xl font-black">₹{(stats.availableForPayout || 0).toLocaleString('en-IN')}</p>
                                </div>
                                <Wallet size={48} className="text-white/50" />
                            </div>
                            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
                                <div>
                                    <p className="text-white/60 text-xs">Total Earned</p>
                                    <p className="font-bold">₹{(stats.totalCommissionEarned || 0).toLocaleString('en-IN')}</p>
                                </div>
                                <div>
                                    <p className="text-white/60 text-xs">Pending</p>
                                    <p className="font-bold">₹{(stats.pendingCommission || 0).toLocaleString('en-IN')}</p>
                                </div>
                                <div>
                                    <p className="text-white/60 text-xs">Total Paid</p>
                                    <p className="font-bold">₹{(stats.totalCommissionPaid || 0).toLocaleString('en-IN')}</p>
                                </div>
                            </div>
                        </div>

                        {/* Payment Details Form */}
                        <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
                            <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-6 flex items-center gap-2">
                                <CreditCard size={24} />
                                Payment Details
                            </h2>

                            <form onSubmit={handleSavePaymentDetails}>
                                {/* Payment Method Selection */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-3">
                                        Payment Method
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('upi')}
                                            className={`p-4 rounded-xl border-2 text-center transition-all ${
                                                paymentMethod === 'upi'
                                                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                                                    : 'border-[var(--color-border-light)] hover:border-gray-300'
                                            }`}
                                        >
                                            <Smartphone className="mx-auto mb-2" size={24} />
                                            <span className="font-semibold">UPI</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('bank_transfer')}
                                            className={`p-4 rounded-xl border-2 text-center transition-all ${
                                                paymentMethod === 'bank_transfer'
                                                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                                                    : 'border-[var(--color-border-light)] hover:border-gray-300'
                                            }`}
                                        >
                                            <Building2 className="mx-auto mb-2" size={24} />
                                            <span className="font-semibold">Bank</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('paytm')}
                                            className={`p-4 rounded-xl border-2 text-center transition-all ${
                                                paymentMethod === 'paytm'
                                                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                                                    : 'border-[var(--color-border-light)] hover:border-gray-300'
                                            }`}
                                        >
                                            <Wallet className="mx-auto mb-2" size={24} />
                                            <span className="font-semibold">Wallet</span>
                                        </button>
                                    </div>
                                </div>

                                {/* UPI Fields */}
                                {paymentMethod === 'upi' && (
                                    <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-xl">
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                UPI ID *
                                            </label>
                                            <input
                                                type="text"
                                                value={upiDetails.upiId}
                                                onChange={(e) => setUpiDetails(prev => ({ ...prev, upiId: e.target.value }))}
                                                placeholder="yourname@upi"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Name on UPI
                                            </label>
                                            <input
                                                type="text"
                                                value={upiDetails.upiName}
                                                onChange={(e) => setUpiDetails(prev => ({ ...prev, upiName: e.target.value }))}
                                                placeholder="Your Name"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Bank Transfer Fields */}
                                {paymentMethod === 'bank_transfer' && (
                                    <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-xl">
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Bank Name
                                            </label>
                                            <input
                                                type="text"
                                                value={bankDetails.bankName}
                                                onChange={(e) => setBankDetails(prev => ({ ...prev, bankName: e.target.value }))}
                                                placeholder="HDFC Bank"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Account Number
                                            </label>
                                            <input
                                                type="text"
                                                value={bankDetails.bankAccountNumber}
                                                onChange={(e) => setBankDetails(prev => ({ ...prev, bankAccountNumber: e.target.value }))}
                                                placeholder="1234567890"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                IFSC Code
                                            </label>
                                            <input
                                                type="text"
                                                value={bankDetails.bankIfscCode}
                                                onChange={(e) => setBankDetails(prev => ({ ...prev, bankIfscCode: e.target.value }))}
                                                placeholder="HDFC0001234"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Account Holder Name
                                            </label>
                                            <input
                                                type="text"
                                                value={bankDetails.bankAccountName}
                                                onChange={(e) => setBankDetails(prev => ({ ...prev, bankAccountName: e.target.value }))}
                                                placeholder="Your Name"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Wallet Fields */}
                                {paymentMethod === 'paytm' && (
                                    <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-xl">
                                        <div>
                                            <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                                Phone Number *
                                            </label>
                                            <input
                                                type="tel"
                                                value={walletDetails.walletPhone}
                                                onChange={(e) => setWalletDetails(prev => ({ ...prev, walletPhone: e.target.value }))}
                                                placeholder="9876543210"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                            />
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {saving ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle size={20} />}
                                    {saving ? 'Saving...' : 'Save Payment Details'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Column - Payout Request & History */}
                    <div className="space-y-6">
                        {/* Payout Request */}
                        <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
                            <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-4 flex items-center gap-2">
                                <ArrowUpRight size={24} />
                                Request Payout
                            </h2>
                            
                            <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                                <p className="text-sm text-[var(--color-text-muted)] mb-1">Available Balance</p>
                                <p className="text-2xl font-black text-[var(--color-text-main)]">
                                    ₹{(stats.availableForPayout || 0).toLocaleString('en-IN')}
                                </p>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-[var(--color-text-main)] mb-2">
                                    Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={payoutAmount}
                                    onChange={(e) => setPayoutAmount(e.target.value)}
                                    placeholder={`Min: ₹${affiliate.paymentThreshold || 100}`}
                                    className="w-full px-4 py-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-bg-input)]"
                                />
                            </div>

                            <button
                                onClick={handleRequestPayout}
                                disabled={requestingPayout || (stats.availableForPayout || 0) <= 0}
                                className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {requestingPayout ? <Loader2 className="animate-spin" size={20} /> : <DollarSign size={20} />}
                                {requestingPayout ? 'Processing...' : 'Request Payout'}
                            </button>
                            
                            <p className="text-xs text-[var(--color-text-muted)] mt-3 text-center">
                                Min payout: ₹{affiliate.paymentThreshold || 100}
                            </p>
                        </div>

                        {/* Payout History */}
                        <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
                            <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-4">
                                Payout History
                            </h2>
                            
                            <div className="space-y-3">
                                {payoutHistory.length > 0 ? (
                                    payoutHistory.slice(0, 5).map((payout) => (
                                        <div key={payout.id} className="p-3 bg-[var(--color-bg-input)] rounded-xl">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-bold text-[var(--color-text-main)]">
                                                    ₹{parseFloat(payout.amount).toLocaleString('en-IN')}
                                                </span>
                                                {getStatusBadge(payout.status)}
                                            </div>
                                            <div className="text-xs text-[var(--color-text-muted)]">
                                                {new Date(payout.requestedAt).toLocaleDateString('en-IN')}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-[var(--color-text-muted)] py-4">
                                        No payout history yet
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AffiliateProfile;
