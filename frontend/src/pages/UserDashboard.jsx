import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, Trophy, ShoppingBag, Clock, Activity, Headphones, Brain, Wallet,
    LayoutDashboard, Award, Heart, Settings, Star, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import api from '../services/api'; // Import API utility
import DashboardLayout from '../layout/DashboardLayout';

// Enhanced Glassmorphism Stat Card
// Enhanced Stat Card - High Visibility (Apple/Modern Style)
const StatCard = ({ icon: IconComp, label, value, subtext = null, gradientFrom, gradientTo, onClick = undefined }) => (
    <div
        onClick={onClick}
        className={`
            relative overflow-hidden rounded-3xl p-6 flex flex-col justify-between transition-all duration-300
            bg-[var(--color-bg-card)] border border-[var(--color-border-light)] shadow-xl
            ${onClick ? 'cursor-pointer hover:-translate-y-2 hover:shadow-2xl hover:border-purple-100' : ''}
            group
        `}
    >
        {/* Subtle Gradient Accent */}
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-10 rounded-bl-full transition-opacity group-hover:opacity-20`} />

        <div className="flex items-center justify-between mb-4 z-10">
            <div className={`p-3 rounded-2xl bg-gradient-to-br ${gradientFrom} ${gradientTo} shadow-lg shadow-${gradientFrom}/30 text-white`}>
                <IconComp size={24} />
            </div>
            {subtext && (
                <span className={`text-xs font-bold px-3 py-1 rounded-full border border-[var(--color-border-light)] bg-[var(--color-bg-input)] text-[var(--color-text-secondary)]`}>
                    {subtext}
                </span>
            )}
        </div>
        <div className="z-10">
            <div className="text-4xl font-black text-[var(--color-text-main)] tracking-tight mb-1">{value}</div>
            <div className="text-sm font-semibold text-[var(--color-text-muted)] tracking-wide uppercase">{label}</div>
        </div>
    </div>
);

const UserDashboard = () => {
    const { user } = useAuth();
    const { courses: rawCourses, orders: rawOrders } = useData();
    const navigate = useNavigate();

    // Local State for Results
    const [results, setResults] = useState([]);
    const [walletData, setWalletData] = useState({ walletBalance: 0, balance: 0, coins: 0, coinBalance: 0 });
    const [isLoading, setIsLoading] = useState(true);

    // Redirect safeguard - only redirect if user has a role that should use a specific dashboard
    // This handles edge cases where users somehow navigate to /dashboard despite having role-specific dashboards
    useEffect(() => {
        if (user) {
            const role = user.role?.toLowerCase();
            if (role === 'admin') navigate('/admin');
            else if (role === 'vendor') navigate('/vendor/dashboard');
            else if (role === 'instructor') navigate('/instructor/dashboard');
            else if (role === 'artist') navigate('/artist/dashboard');
            else if (role === 'author') navigate('/author/dashboard');
            else if (role === 'editor') navigate('/editor/dashboard');
            else if (role === 'gaushala_owner') navigate('/gaushala/dashboard');
        }
    }, [user, navigate]);

    // Fetch Backend Data (Wallet & Results)
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Wallet
                try {
                    const walletRes = await api.get('/v1/wallet/me');
                    if (walletRes.data.success) {
                        setWalletData(walletRes.data.data);
                    }
                } catch (e) {
                    console.warn("Wallet fetch failed", e);
                }

                // Fetch Results (Quiz/Exam)
                try {
                    const resultsRes = await api.get('/quizzes/my-results');
                    if (resultsRes.data.success) {
                        // Ensure data is array
                        const data = resultsRes.data.data || [];
                        // Add type if missing
                        const resultsWithType = data.map(r => ({ ...r, type: r.type || 'quiz' }));
                        setResults(resultsWithType);
                    }
                } catch (e) {
                    console.warn("Results fetch failed", e);
                }

            } catch (err) {
                console.error("Dashboard Data Fetch Error:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    // Data Processing
    const courses = rawCourses || [];
    const allOrders = rawOrders || [];
    const orders = user ? allOrders.filter(o => o.buyerEmail === user.email) : [];
    const totalSpent = orders.reduce((acc, order) => acc + order.total, 0);

    // Stats Calculation
    const quizzesTaken = results.filter(r => r.type === 'quiz').length;
    // Calculate average safely
    const validScores = results.filter(r => typeof r.score === 'number');
    const averageScore = validScores.length > 0
        ? Math.round(validScores.reduce((acc, r) => acc + r.percentage, 0) / validScores.length)
        : 0;

    const userStats = {
        coursesEnrolled: courses.length,
        coursesCompleted: courses.filter(c => c.progress === 100).length,
        totalLearningHours: Math.floor(quizzesTaken * 0.5) + (courses.length * 2), // Estimation based on activity
        quizzesTaken: quizzesTaken,
        averageQuizScore: averageScore,
        productsOrdered: orders.length,
        totalSpent: totalSpent,
        walletBalance: walletData.walletBalance || walletData.balance || 0
    };

    const recentActivity = [
        ...results.slice(0, 3).map(r => ({
            id: `result-${r.id}`,
            type: r.type,
            title: `${r.type === 'exam' ? 'Exam Passed' : 'Quiz Completed'}: ${r.title}`,
            subtext: `Score: ${r.percentage?.toFixed(0)}%`,
            time: new Date(r.createdAt || r.attemptDate).toLocaleDateString(),
            timestamp: new Date(r.createdAt || r.attemptDate).getTime(),
            icon: Trophy,
            gradientFrom: 'from-amber-400',
            gradientTo: 'to-orange-600'
        })),
        ...orders.slice(0, 2).map(o => ({
            id: `order-${o.id}`,
            type: 'order',
            title: `Order #${o.id.toString().slice(-4)}`,
            subtext: `${o.items?.length} Items`,
            time: new Date(o.date).toLocaleDateString(),
            timestamp: new Date(o.date).getTime(),
            icon: ShoppingBag,
            gradientFrom: 'from-blue-400',
            gradientTo: 'to-indigo-600'
        }))
    ].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

    if (recentActivity.length === 0) {
        recentActivity.push({
            id: 1, type: 'system', title: 'Welcome to Bharat!', subtext: 'Start your journey today', time: 'Just now',
            icon: Star, gradientFrom: 'from-emerald-400', gradientTo: 'to-teal-600'
        });
    }

    const menuItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/wallet', label: 'My Wallet', icon: Wallet },
        { path: '/my-courses', label: 'My Learning', icon: BookOpen },
        { path: '/my-orders', label: 'My Orders', icon: ShoppingBag },
        { path: '/my-results', label: 'Performance', icon: Trophy },
        { path: '/certificates', label: 'Certificates', icon: Award },
        { path: '/wishlist', label: 'Wishlist', icon: Heart },
        { path: '/profile', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-[var(--color-bg-body)] text-[var(--color-text-main)] font-sans">
            <DashboardLayout
                menuItems={menuItems}
                sidebarTitle="Bharat"
                title={`Hello, ${user?.name?.split(' ')[0] || 'Student'}`}
                subtitle="Your learning command center is ready."
            >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
                    <StatCard
                        icon={BookOpen}
                        label="Enrolled"
                        value={userStats.coursesEnrolled}
                        subtext={`${userStats.coursesCompleted} Done`}
                        gradientFrom="from-emerald-400"
                        gradientTo="to-emerald-600"
                        onClick={() => navigate('/my-courses')}
                    />
                    <StatCard
                        icon={Clock}
                        label="Hours Learned"
                        value={userStats.totalLearningHours}
                        gradientFrom="from-cyan-400"
                        gradientTo="to-blue-600"
                    />
                    <StatCard
                        icon={Trophy}
                        label="Avg Score"
                        value={`${userStats.averageQuizScore}%`}
                        subtext={`${userStats.quizzesTaken} Quizzes`}
                        gradientFrom="from-amber-400"
                        gradientTo="to-orange-600"
                        onClick={() => navigate('/my-results')}
                    />
                    <StatCard
                        icon={Wallet}
                        label="Balance"
                        value={`₹${userStats.totalSpent}`}
                        subtext={`${userStats.walletBalance} Credits`}
                        gradientFrom="from-purple-400"
                        gradientTo="to-pink-600"
                        onClick={() => navigate('/wallet')}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                    {/* Recent Activity */}
                    <div className="lg:col-span-2 bg-[var(--color-bg-card)] border border-[var(--color-border-light)] rounded-3xl p-8 shadow-xl">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-50 rounded-xl border border-purple-100">
                                    <Activity size={20} className="text-purple-600" />
                                </div>
                                <h2 className="text-xl font-bold text-[var(--color-text-main)] tracking-wide">Recent Activity</h2>
                            </div>
                            <button className="text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors">View All</button>
                        </div>

                        <div className="flex flex-col gap-4">
                            {recentActivity.map((activity, idx) => (
                                <div key={idx} className="flex items-center p-4 rounded-2xl bg-[var(--color-bg-input)] border border-[var(--color-border-light)] hover:bg-[var(--color-bg-card)] hover:shadow-md transition-all group">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-br ${activity.gradientFrom} ${activity.gradientTo} shadow-lg mr-4 group-hover:scale-110 transition-transform`}>
                                        <activity.icon size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-bold text-[var(--color-text-main)]">{activity.title}</div>
                                        <div className="text-xs text-[var(--color-text-muted)] mt-1 flex items-center gap-2">
                                            <span>{activity.time}</span>
                                            {activity.subtext && (
                                                <>
                                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                    <span className="text-[var(--color-text-secondary)] font-medium">{activity.subtext}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <ChevronRight size={18} className="text-gray-400 group-hover:text-purple-600 transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Shortcuts */}
                    <div className="flex flex-col gap-6">
                        {/* Mindfulness Card */}
                        <div className="group relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-pink-600 to-rose-900 shadow-2xl transition-all hover:shadow-pink-900/50">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            <Brain size={40} className="text-white mb-6 drop-shadow-lg" />
                            <h3 className="text-2xl font-bold text-white mb-2">Mindfulness</h3>
                            <p className="text-pink-100 text-sm mb-6 opacity-90">Take a moment to breathe and focus.</p>
                            <button
                                onClick={() => navigate('/meditation')}
                                className="w-full py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
                            >
                                Start Session <ChevronRight size={16} />
                            </button>
                        </div>

                        {/* Music Card */}
                        <div className="group relative overflow-hidden rounded-3xl p-8 bg-gradient-to-br from-indigo-600 to-blue-900 shadow-2xl transition-all hover:shadow-blue-900/50">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            <Headphones size={40} className="text-white mb-6 drop-shadow-lg" />
                            <h3 className="text-2xl font-bold text-white mb-2">Focus Music</h3>
                            <p className="text-indigo-100 text-sm mb-6 opacity-90">Curated playlists for deep work.</p>
                            <button
                                onClick={() => navigate('/music')}
                                className="w-full py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
                            >
                                Listen Now <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </div>
    );
};

export default UserDashboard;
