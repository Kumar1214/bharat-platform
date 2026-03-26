import React from 'react';
import { Calendar, DollarSign, Star, TrendingUp, MessageCircle, ArrowRight, Clock, Box, ShieldCheck, Sparkles, FileText, User } from 'lucide-react';

export const UpcomingSessions = () => {
    const sessions = [
        { id: 1, type: 'Kundali Matching', time: '10:00 AM', duration: '45 min', price: '₹2,500', status: 'Confirmed', client: 'Akash G.' },
        { id: 2, type: 'Career Analysis', time: '11:00 AM', duration: '60 min', price: '₹3,500', status: 'Pending', client: 'Sneha R.' },
        { id: 3, type: 'Horoscope Reading', time: '01:00 PM', duration: '30 min', price: '₹1,500', status: 'Confirmed', client: 'Vikram S.' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 rounded-xl">
                        <Calendar className="text-purple-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Upcoming Sessions</h4>
                </div>
                <button className="text-sm font-medium text-purple-600 hover:text-purple-700 flex items-center gap-1 transition-colors">
                    Manage Schedule <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {sessions.map((session) => (
                    <div key={session.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex gap-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                                    {session.time.split(':')[0]}
                                </div>
                                <div>
                                    <h5 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{session.type}</h5>
                                    <div className="flex items-center gap-2">
                                        <User size={10} className="text-gray-400" />
                                        <p className="text-xs text-gray-500 font-medium">{session.client}</p>
                                    </div>
                                </div>
                            </div>
                            <span className="text-sm font-black text-gray-900">{session.price}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                    <Clock size={12} className="text-gray-400" />
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">{session.duration}</span>
                                </div>
                                <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${session.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {session.status}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-1.5 hover:bg-purple-50 text-gray-400 hover:text-purple-600 rounded-lg transition-colors">
                                    <MessageCircle size={16} />
                                </button>
                                <button className="text-xs font-bold text-white bg-purple-600 px-3 py-1.5 rounded-xl hover:bg-purple-700 transition-colors">
                                    Start
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const EarningsOverview = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 rounded-xl">
                        <DollarSign className="text-amber-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Earnings Overview</h4>
                </div>
            </div>
            <div className="space-y-4">
                <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 text-white shadow-lg shadow-purple-900/20">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">Total Balance</p>
                            <h2 className="text-3xl font-black">₹78,250</h2>
                        </div>
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                        <div>
                            <p className="text-[9px] font-bold uppercase opacity-60">Today</p>
                            <p className="text-sm font-black">₹5,500</p>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold uppercase opacity-60">This Week</p>
                            <p className="text-sm font-black">₹18,000</p>
                        </div>
                    </div>
                    <button className="w-full mt-6 py-3 bg-white text-purple-700 text-xs font-black rounded-2xl shadow-sm active:scale-[0.98] transition-all">
                        Withdraw Earnings
                    </button>
                </div>
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-500">Platform Fee (10%)</span>
                        <span className="text-xs font-bold text-rose-500">- ₹7,825</span>
                    </div>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200">
                        <span className="text-xs font-black text-gray-900">Net Earnings</span>
                        <span className="text-xs font-black text-emerald-600">₹70,425</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ClientReviews = () => {
    const reviews = [
        { id: 1, user: 'Rahul V.', rating: 5, comment: 'Very accurate predictions. Helped me make a major career choice.', type: 'Career Analysis' },
        { id: 2, user: 'Amit S.', rating: 5, comment: 'Excellent Kundali matching. Very detailed and professional.', type: 'Kundali Matching' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-50 rounded-xl">
                        <Star className="text-yellow-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Client Reviews</h4>
                </div>
                <div className="flex items-center gap-1 text-yellow-600">
                    <span className="text-lg font-black">4.9</span>
                    <Star size={16} fill="currentColor" />
                </div>
            </div>
            <div className="space-y-4">
                {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <h5 className="text-sm font-bold text-gray-900">{rev.user}</h5>
                            <div className="flex gap-0.5">
                                {[...Array(rev.rating)].map((_, i) => (
                                    <Star key={i} size={10} className="text-yellow-500" fill="currentColor" />
                                ))}
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 italic mb-2 line-clamp-2">"{rev.comment}"</p>
                        <p className="text-[9px] text-purple-600 font-bold uppercase tracking-wider">{rev.type}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const ServicePerformance = () => {
    const stats = [
        { name: 'Kundali Matching', count: 45, value: '₹2,500 avg' },
        { name: 'Career Analysis', count: 32, value: '₹3,500 avg' },
        { name: 'Horoscope Reading', count: 67, value: '₹1,500 avg' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-50 rounded-xl">
                    <TrendingUp className="text-emerald-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Service Performance</h4>
            </div>
            <div className="space-y-3">
                {stats.map((stat, i) => (
                    <div key={i} className="p-3 rounded-2xl bg-gray-50 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100">
                        <div className="flex justify-between items-center">
                            <div>
                                <h5 className="text-sm font-bold text-gray-900">{stat.name}</h5>
                                <p className="text-[10px] text-gray-400 font-medium">{stat.count} sessions conducted</p>
                            </div>
                            <span className="text-xs font-black text-gray-900">{stat.value}</span>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-bold rounded-2xl transition-colors">
                View Detailed Analytics
            </button>
        </div>
    );
};

export const PendingRequests = () => {
    const requests = [
        { id: 1, user: 'Deepika K.', type: 'Love Life Reading', date: 'Feb 14', status: 'New' },
        { id: 2, user: 'Rohan M.', type: 'Gemstone Consultation', date: 'Feb 13', status: 'New' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <MessageCircle className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Pending Requests</h4>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold">2 New</span>
            </div>
            <div className="space-y-3">
                {requests.map((req) => (
                    <div key={req.id} className="p-4 rounded-2xl bg-blue-50/30 border border-blue-100/50 flex items-center justify-between">
                        <div>
                            <h5 className="text-sm font-bold text-gray-900">{req.user}</h5>
                            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">{req.type}</p>
                            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Requested for {req.date}</p>
                        </div>
                        <button className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm active:scale-95">
                            <ArrowRight size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const AIAstrologyAssistance = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-50 rounded-xl">
                    <Sparkles className="text-indigo-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">AI Assistance</h4>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 mb-4">
                <div className="flex items-center gap-2 mb-2 text-indigo-600">
                    <ShieldCheck size={16} />
                    <span className="text-xs font-black uppercase tracking-wider">Status: Ready</span>
                </div>
                <p className="text-[11px] text-indigo-900/70 font-medium">Automatic Kundali matching for today's sessions is complete. Daily horoscopes updated.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all text-gray-600 hover:text-indigo-600 group">
                    <FileText size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Generate Report</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all text-gray-600 hover:text-indigo-600 group">
                    <Sparkles size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Analyze Chart</span>
                </button>
            </div>
        </div>
    );
};

const AstrologerWidgets = ({ widget }) => {
    switch (widget) {
        case 'UpcomingSessions':
            return <UpcomingSessions />;
        case 'EarningsOverview':
            return <EarningsOverview />;
        case 'ClientReviews':
            return <ClientReviews />;
        case 'ServicePerformance':
            return <ServicePerformance />;
        case 'PendingRequests':
            return <PendingRequests />;
        case 'AIAstrologyAssistance':
            return <AIAstrologyAssistance />;
        default:
            return null;
    }
};

export default AstrologerWidgets;
