import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Gift, TrendingUp, Users, DollarSign, Copy, CheckCircle,
    ArrowUpRight, ArrowDownRight, Loader2, ExternalLink,
    QrCode, Share2, Gift as RewardIcon, Target
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { affiliateService } from '../services/api';

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, subtext = null, trend = null, color }) => (
    <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl bg-${color}-100 text-${color}-600`}>
                <Icon size={24} />
            </div>
            {trend && (
                <span className={`flex items-center gap-1 text-sm font-semibold ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                    {Math.abs(trend)}%
                </span>
            )}
        </div>
        <div className="text-3xl font-black text-[var(--color-text-main)] mb-1">{value}</div>
        <div className="text-sm text-[var(--color-text-muted)]">{label}</div>
        {subtext && <div className="text-xs text-[var(--color-text-muted)] mt-2">{subtext}</div>}
    </div>
);

// Recent Referral Item
const ReferralItem = ({ referral }) => (
    <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg-input)]">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold">
                {referral.status === 'sale' ? '₹' : '👁'}
            </div>
            <div>
                <div className="font-semibold text-[var(--color-text-main)]">
                    {referral.status === 'sale' ? 'Sale Converted' : 'Link Click'}
                </div>
                <div className="text-xs text-[var(--color-text-muted)]">
                    {new Date(referral.clickDate).toLocaleDateString('en-IN')}
                </div>
            </div>
        </div>
        <div className="text-right">
            {referral.status === 'sale' && (
                <div className="font-bold text-green-600">+₹{referral.commissionAmount}</div>
            )}
            <div className="text-xs text-[var(--color-text-muted)]">
                ₹{referral.orderAmount || 0}
            </div>
        </div>
    </div>
);

// Commission Item
const CommissionItem = ({ commission }) => {
    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-700',
        confirmed: 'bg-green-100 text-green-700',
        paid: 'bg-blue-100 text-blue-700',
        cancelled: 'bg-red-100 text-red-700',
        refunded: 'bg-gray-100 text-gray-700'
    };

    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg-input)]">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                    <DollarSign size={20} />
                </div>
                <div>
                    <div className="font-semibold text-[var(--color-text-main)]">
                        Order #{commission.orderId}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                        {new Date(commission.conversionDate).toLocaleDateString('en-IN')}
                    </div>
                </div>
            </div>
            <div className="text-right">
                <div className="font-bold text-[var(--color-text-main)]">+₹{commission.commissionAmount}</div>
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[commission.status] || 'bg-gray-100'}`}>
                    {commission.status}
                </span>
            </div>
        </div>
    );
};

const AffiliateDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [affiliateData, setAffiliateData] = useState(null);
    const [commissions, setCommissions] = useState([]);
    const [referrals, setReferrals] = useState([]);
    const [linkCopied, setLinkCopied] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError('');

            const [dashboardRes, commissionsRes, referralsRes] = await Promise.all([
                affiliateService.getDashboard(),
                affiliateService.getMyCommissions({ limit: 5 }),
                affiliateService.getMyReferrals({ limit: 5 })
            ]);

            if (dashboardRes.data.success) {
                setAffiliateData(dashboardRes.data.data);
            }

            if (commissionsRes.data.success) {
                setCommissions(commissionsRes.data.data || []);
            }

            if (referralsRes.data.success) {
                setReferrals(referralsRes.data.data || []);
            }
        } catch (err) {
            console.error('Failed to fetch affiliate data:', err);
            if (err.response?.status === 404) {
                // Not an affiliate yet
                setAffiliateData(null);
            } else {
                setError('Failed to load affiliate dashboard');
            }
        } finally {
            setLoading(false);
        }
    };

    const copyReferralLink = () => {
        if (affiliateData?.affiliateLink) {
            navigator.clipboard.writeText(affiliateData.affiliateLink);
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        }
    };

    const generateWhatsAppShare = () => {
        const text = `Join me on Bharat World! Use my referral link to get started: ${affiliateData?.affiliateLink}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-main)]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin text-orange-500" size={40} />
                    <p className="text-[var(--color-text-muted)]">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // If not an affiliate, show CTA
    if (!affiliateData || !affiliateData.affiliate) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-main)] py-12">
                <div className="container">
                    <div className="max-w-2xl mx-auto text-center">
                        <div className="inline-flex items-center justify-center p-4 rounded-full bg-orange-100 text-orange-600 mb-6">
                            <Gift size={48} />
                        </div>
                        <h1 className="text-3xl font-black text-[var(--color-text-main)] mb-4">
                            Start Earning with Affiliate Program
                        </h1>
                        <p className="text-lg text-[var(--color-text-muted)] mb-8">
                            Join our affiliate program and earn commission on every sale made through your referral link.
                        </p>
                        <button
                            onClick={() => navigate('/affiliate/apply')}
                            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all"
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
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-[var(--color-text-main)]">
                            Affiliate Dashboard
                        </h1>
                        <p className="text-[var(--color-text-muted)]">
                            Welcome back! Here's your affiliate performance.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate('/affiliate/profile')}
                            className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-xl font-semibold text-[var(--color-text-main)] hover:bg-[var(--color-bg-input)] transition-colors"
                        >
                            Settings
                        </button>
                        {affiliate.status === 'approved' && (
                            <button
                                onClick={generateWhatsAppShare}
                                className="px-4 py-2 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors flex items-center gap-2"
                            >
                                <Share2 size={18} /> Share
                            </button>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="p-4 mb-6 rounded-xl bg-red-50 text-red-600 border border-red-200">
                        {error}
                    </div>
                )}

                {/* Status Banner */}
                {affiliate.status !== 'approved' && (
                    <div className={`p-4 mb-6 rounded-xl border ${affiliate.status === 'pending'
                            ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}>
                        <div className="flex items-center gap-2">
                            <Target size={20} />
                            <span className="font-semibold">
                                {affiliate.status === 'pending'
                                    ? 'Your application is pending approval'
                                    : `Your application was ${affiliate.status}`
                                }
                            </span>
                        </div>
                    </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatCard
                        icon={Users}
                        label="Total Clicks"
                        value={stats.totalClicks || 0}
                        color="blue"
                    />
                    <StatCard
                        icon={TrendingUp}
                        label="Conversions"
                        value={stats.totalConversions || 0}
                        color="green"
                    />
                    <StatCard
                        icon={DollarSign}
                        label="Total Earned"
                        value={`₹${(stats.totalCommissionEarned || 0).toLocaleString('en-IN')}`}
                        subtext="All time"
                        color="orange"
                    />
                    <StatCard
                        icon={Gift}
                        label="Available"
                        value={`₹${(stats.availableForPayout || 0).toLocaleString('en-IN')}`}
                        subtext={`Min ₹${affiliate.paymentThreshold || 100} for payout`}
                        color="purple"
                    />
                </div>

                {/* Referral Link Section */}
                {affiliate.status === 'approved' && (
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 mb-8 text-white">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <div className="flex-1">
                                <h3 className="font-bold text-lg mb-1">Your Referral Link</h3>
                                <p className="text-white/80 text-sm mb-3">Share this link to earn commission</p>
                                <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-3">
                                    <code className="flex-1 text-white font-mono text-sm truncate">
                                        {affiliateData.affiliateLink || `${window.location.origin}?ref=${affiliate.affiliateCode}`}
                                    </code>
                                    <button
                                        onClick={copyReferralLink}
                                        className="p-2 bg-white/30 rounded-lg hover:bg-white/40 transition-colors"
                                    >
                                        {linkCopied ? <CheckCircle size={18} /> : <Copy size={18} />}
                                    </button>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={generateWhatsAppShare}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-white text-green-600 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
                                >
                                    <Share2 size={18} /> WhatsApp
                                </button>
                                <button
                                    onClick={() => {
                                        const text = `Check out Bharat World! Use my referral: ${affiliateData.affiliateLink || `${window.location.origin}?ref=${affiliate.affiliateCode}`}`;
                                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                                    }}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-colors"
                                >
                                    <ExternalLink size={18} /> Twitter
                                </button>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/20">
                            <div className="flex items-center justify-between text-sm">
                                <span>Your Affiliate Code:</span>
                                <span className="font-mono font-bold text-lg">{affiliate.affiliateCode}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Two Column Layout */}
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Recent Commissions */}
                    <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-[var(--color-text-main)]">
                                Recent Commissions
                            </h2>
                            <button className="text-orange-500 font-semibold text-sm hover:underline">
                                View All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {commissions.length > 0 ? (
                                commissions.slice(0, 5).map((commission, index) => (
                                    <CommissionItem key={index} commission={commission} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-[var(--color-text-muted)]">
                                    No commissions yet. Start sharing your link!
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Referrals */}
                    <div className="bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-light)] p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-[var(--color-text-main)]">
                                Recent Activity
                            </h2>
                            <button className="text-orange-500 font-semibold text-sm hover:underline">
                                View All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {referrals.length > 0 ? (
                                referrals.slice(0, 5).map((referral, index) => (
                                    <ReferralItem key={index} referral={referral} />
                                ))
                            ) : (
                                <div className="text-center py-8 text-[var(--color-text-muted)]">
                                    No referrals yet. Share your link to get started!
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Pending Commission Alert */}
                {stats.pendingCommission > 0 && (
                    <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-2xl">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-yellow-100 text-yellow-600">
                                <Loader2 size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-[var(--color-text-main)]">
                                    Pending Commission: ₹{stats.pendingCommission.toLocaleString('en-IN')}
                                </h3>
                                <p className="text-sm text-[var(--color-text-muted)]">
                                    This will be available once orders are confirmed/delivered
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AffiliateDashboard;
