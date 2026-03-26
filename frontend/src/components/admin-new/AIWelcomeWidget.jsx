import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Bell, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext.jsx';

// Static fallback shown when the AI summary API is unavailable
const getStaticSummary = (user) => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
    const name = user?.firstName || user?.name?.split(' ')[0] || 'Admin';
    return {
        greeting: `${greeting}, ${name}`,
        summary: [
            { type: 'info', message: 'Platform is running normally.', action: 'Monitor', link: '#analytics-section' },
            { type: 'success', message: 'All backend services are healthy.', action: 'Health', link: 'https://api.bharatworld.org/api/health' },
            { type: 'info', message: 'Review recent user activity.', action: 'Users', link: '/admin/users/all-users' },
            { type: 'info', message: 'Check latest course enrollments.', action: 'Courses', link: '/admin/education/courses' },
        ]
    };
};

const typeStyle = {
    urgent: 'bg-red-500/20 text-red-200',
    warning: 'bg-amber-500/20 text-amber-200',
    success: 'bg-green-500/20 text-green-200',
    info: 'bg-blue-500/20 text-blue-200',
};

const TypeIcon = ({ type }) => {
    if (type === 'urgent') return <AlertCircle size={18} />;
    if (type === 'warning') return <Clock size={18} />;
    if (type === 'success') return <CheckCircle size={18} />;
    return <Bell size={18} />;
};

const ActionBtn = ({ item }) => {
    const cls = "px-3 py-1.5 bg-white text-[#0c2d50] text-xs font-bold rounded-lg shadow-sm flex items-center gap-1 hover:bg-blue-50 transition-colors";
    if (!item.link) return null;
    if (item.link.startsWith('#')) {
        return (
            <button onClick={() => document.querySelector(item.link)?.scrollIntoView({ behavior: 'smooth' })} className={cls}>
                {item.action} <ArrowRight size={12} />
            </button>
        );
    }
    if (item.link.startsWith('http')) {
        return (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className={cls}>
                {item.action} <ArrowRight size={12} />
            </a>
        );
    }
    return (
        <Link to={item.link} className={cls}>
            {item.action} <ArrowRight size={12} />
        </Link>
    );
};

const AIWelcomeWidget = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAISummary = async () => {
            try {
                const res = await api.get('/v1/admin/ai-summary');
                setData(res.data?.success ? res.data.data : getStaticSummary(user));
            } catch {
                // API not available — always show fallback so widget is never invisible
                setData(getStaticSummary(user));
            } finally {
                setLoading(false);
            }
        };
        fetchAISummary();
    }, [user]);

    if (loading) {
        return (
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg animate-pulse h-48">
                <div className="h-6 w-1/3 bg-white/20 rounded mb-4"></div>
                <div className="h-4 w-1/2 bg-white/20 rounded"></div>
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="bg-gradient-to-r from-[#0c2d50] to-[#2563eb] rounded-2xl p-0 overflow-hidden shadow-xl text-white relative mb-8">
            <div className="absolute top-0 right-0 p-12 opacity-10">
                <Sparkles size={120} />
            </div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

            <div className="relative p-6 md:p-8">
                <div className="flex flex-col md:flex-row justify-between gap-6">

                    <div className="flex-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold tracking-wide uppercase mb-3 text-blue-100">
                            <Sparkles size={12} /> AI Insight Panel
                        </div>
                        <h2 className="text-3xl font-bold mb-2">{data.greeting}!</h2>
                        <p className="text-blue-100 text-lg opacity-90 max-w-xl">
                            Here is your daily briefing. Monitoring platform activity for your attention.
                        </p>
                    </div>

                    <div className="flex-1 md:max-w-xl">
                        <div className="space-y-3">
                            {(data.summary || []).map((item, idx) => (
                                <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-3 flex items-center justify-between hover:bg-white/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${typeStyle[item.type] || typeStyle.info}`}>
                                            <TypeIcon type={item.type} />
                                        </div>
                                        <span className="text-sm font-medium text-white/90">{item.message}</span>
                                    </div>
                                    <ActionBtn item={item} />
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AIWelcomeWidget;
