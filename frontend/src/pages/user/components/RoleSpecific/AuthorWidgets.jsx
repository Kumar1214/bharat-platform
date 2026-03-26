import React from 'react';
import { Book, Users, PenTool, Wallet, Star, TrendingUp, Plus, FileText, ArrowRight, BookOpen, Clock } from 'lucide-react';

export const BookSales = () => {
    const salesData = [
        { id: 1, title: 'The Spiritual Journey', today: 12, week: 85, month: 342, trend: '+15%' },
        { id: 2, title: 'Sacred Teachings of Vedas', today: 5, week: 32, month: 145, trend: '+8%' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 rounded-xl">
                        <TrendingUp className="text-purple-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Book Sales</h4>
                </div>
                <button className="text-sm font-medium text-purple-600 hover:text-purple-700 flex items-center gap-1 transition-colors">
                    Detailed Report <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {salesData.map((book) => (
                    <div key={book.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h5 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-1">{book.title}</h5>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Top Seller</p>
                            </div>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">{book.trend}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-4">
                            <div className="text-center">
                                <p className="text-[9px] text-gray-400 font-bold uppercase">Today</p>
                                <p className="text-sm font-black text-gray-900">{book.today}</p>
                            </div>
                            <div className="text-center border-x border-gray-200">
                                <p className="text-[9px] text-gray-400 font-bold uppercase">Week</p>
                                <p className="text-sm font-black text-gray-900">{book.week}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[9px] text-gray-400 font-bold uppercase">Month</p>
                                <p className="text-sm font-black text-gray-900">{book.month}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const ReaderAnalytics = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <Users className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Reader Analytics</h4>
                </div>
            </div>
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-500">Average Completion Rate</span>
                        <span className="text-sm font-bold text-blue-600">68%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full transition-all duration-1000" style={{ width: '68%' }}></div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-blue-50/50">
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">Active Readers</p>
                        <h5 className="text-xl font-black text-blue-900">2,345</h5>
                        <p className="text-[10px] text-blue-600/70 font-medium">+5% this month</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-indigo-50/50">
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">Top Region</p>
                        <h5 className="text-lg font-black text-indigo-900">Maharashtra</h5>
                        <p className="text-[10px] text-indigo-600/70 font-medium">42% of readers</p>
                    </div>
                </div>
                <div className="pt-2 border-t border-gray-50">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-3">Most Popular Chapter</p>
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-gray-50">
                        <div className="flex items-center gap-3">
                            <BookOpen size={16} className="text-gray-400" />
                            <span className="text-sm font-bold text-gray-700">Chapter 8: The Awakening</span>
                        </div>
                        <span className="text-xs font-bold text-gray-400">82% read</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const WritingDashboard = () => {
    const projects = [
        { id: 1, title: 'Divine Wisdom', progress: 70, lastEdited: '2h ago', chapters: 12 },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-xl">
                        <PenTool className="text-emerald-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Writing Dashboard</h4>
                </div>
                <button className="p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors">
                    <Plus size={18} />
                </button>
            </div>
            <div className="space-y-4">
                {projects.map((project) => (
                    <div key={project.id} className="p-5 rounded-2xl border border-emerald-100 bg-emerald-50/30">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h5 className="font-bold text-gray-900">{project.title}</h5>
                                <div className="flex items-center gap-2 mt-1">
                                    <Clock size={12} className="text-gray-400" />
                                    <span className="text-[10px] text-gray-400 font-medium">Last edited {project.lastEdited}</span>
                                </div>
                            </div>
                            <span className="text-sm font-black text-emerald-600">{project.progress}%</span>
                        </div>
                        <div className="w-full bg-emerald-100 rounded-full h-2 mb-6">
                            <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${project.progress}%` }}></div>
                        </div>
                        <div className="flex gap-2">
                            <button className="flex-1 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-colors">
                                Continue Writing
                            </button>
                            <button className="px-3 py-2 bg-white text-emerald-600 border border-emerald-200 text-xs font-bold rounded-xl hover:bg-emerald-50 transition-colors">
                                Edit Draft
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors">
                    <FileText size={16} />
                    <span className="text-xs font-bold">Add Chapter</span>
                </button>
                <button className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors">
                    <Star size={16} />
                    <span className="text-xs font-bold">View Feedback</span>
                </button>
            </div>
        </div>
    );
};

export const RoyaltyOverview = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 rounded-xl">
                        <Wallet className="text-amber-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Royalty Overview</h4>
                </div>
            </div>
            <div className="space-y-4">
                <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500 to-amber-600 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-80 mb-1">Total Earnings</p>
                    <h2 className="text-3xl font-black mb-4">₹1,89,000</h2>
                    <div className="flex justify-between items-center pt-4 border-t border-white/20">
                        <div>
                            <p className="text-[9px] font-bold uppercase opacity-70">This Month</p>
                            <p className="text-sm font-bold">₹32,000</p>
                        </div>
                        <button className="px-4 py-2 bg-white text-amber-600 text-xs font-bold rounded-xl shadow-lg shadow-amber-900/10 active:scale-95 transition-all">
                            Withdraw
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-gray-50">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Pending</p>
                        <p className="text-lg font-black text-gray-900">₹12,000</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-gray-50">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Paid Out</p>
                        <p className="text-lg font-black text-gray-600">₹1,45,000</p>
                    </div>
                </div>
            </div>
            <button className="w-full mt-4 py-3 text-amber-600 bg-amber-50 hover:bg-amber-100 text-xs font-bold rounded-2xl transition-colors flex items-center justify-center gap-2">
                <FileText size={14} />
                Detailed Royalty Report
            </button>
        </div>
    );
};

export const AuthorReviews = () => {
    const reviews = [
        { id: 1, user: 'Rahul V.', rating: 5, comment: 'Life changing book. Must read for everyone.', book: 'Divine Wisdom' },
        { id: 2, user: 'Anita S.', rating: 4, comment: 'Very insightful but chapters could be shorter.', book: 'Spiritual Journey' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-50 rounded-xl">
                        <Star className="text-yellow-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Reviews & Ratings</h4>
                </div>
                <div className="flex items-center gap-1 text-yellow-600">
                    <span className="text-lg font-black">4.5</span>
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
                        <p className="text-[9px] text-purple-600 font-bold uppercase tracking-wider">{rev.book}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const AuthorPromotions = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-rose-50 rounded-xl">
                    <TrendingUp className="text-rose-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Promotions</h4>
            </div>
            <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100">
                    <h5 className="text-sm font-bold text-rose-900 mb-1">Winter Reading Sale</h5>
                    <p className="text-xs text-rose-700/80 mb-3">Your books are currently 20% off. Ending in 3 days.</p>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-600 uppercase">Active</span>
                        <span className="text-[10px] font-bold text-rose-900">+30% Sales</span>
                    </div>
                </div>
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                    <h5 className="text-sm font-bold text-indigo-900 mb-1">Featured Spotlight</h5>
                    <p className="text-xs text-indigo-700/80">You will be featured on the homepage next week!</p>
                </div>
            </div>
        </div>
    );
};

const AuthorWidgets = ({ widget }) => {
    switch (widget) {
        case 'BookSales':
            return <BookSales />;
        case 'ReaderAnalytics':
            return <ReaderAnalytics />;
        case 'WritingDashboard':
            return <WritingDashboard />;
        case 'RoyaltyOverview':
            return <RoyaltyOverview />;
        case 'Reviews':
            return <AuthorReviews />;
        case 'Promotions':
            return <AuthorPromotions />; // Added this as per design but not in userRoles.js widgets list yet
        default:
            return null;
    }
};

export default AuthorWidgets;
