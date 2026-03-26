import React from 'react';
import { Music, BarChart3, TrendingUp, Users, Star, ArrowRight, Play, Disc, Mic2, Plus } from 'lucide-react';

export const ReleaseMusic = () => {
    const recentReleases = [
        { id: 1, title: 'Vedic Chants Vol. 1', streams: '12.4K', status: 'Published', date: 'Feb 10' },
        { id: 2, title: 'Soulful Bhajans', streams: '8.2K', status: 'Published', date: 'Jan 25' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-pink-50 rounded-xl">
                        <Music className="text-pink-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Your Releases</h4>
                </div>
                <button className="text-sm font-medium text-pink-600 hover:text-pink-700 flex items-center gap-1 transition-colors">
                    View All <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {recentReleases.map((track) => (
                    <div key={track.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600">
                                    <Disc size={20} />
                                </div>
                                <div>
                                    <h5 className="font-bold text-gray-900 group-hover:text-pink-600 transition-colors">{track.title}</h5>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{track.date} • {track.streams} Streams</p>
                                </div>
                            </div>
                            <button className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition-all">
                                <Play size={18} fill="currentColor" />
                            </button>
                        </div>
                    </div>
                ))}
                <button className="w-full mt-2 py-3 border-2 border-dashed border-gray-100 hover:border-pink-200 hover:bg-pink-50/30 rounded-2xl text-gray-400 hover:text-pink-600 text-xs font-bold transition-all flex items-center justify-center gap-2">
                    <Plus size={16} /> Release New Music
                </button>
            </div>
        </div>
    );
};

export const ListenerAnalytics = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl">
                        <BarChart3 className="text-indigo-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Listener Analytics</h4>
                </div>
            </div>
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-indigo-50/50">
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">Monthly Listeners</p>
                        <h5 className="text-xl font-black text-indigo-900">24.5K</h5>
                        <p className="text-[10px] text-indigo-600/70 font-medium">+8% this month</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-rose-50/50">
                        <p className="text-xs text-rose-600 font-bold uppercase tracking-wider mb-1">Total Streams</p>
                        <h5 className="text-xl font-black text-rose-900">142K</h5>
                        <p className="text-[10px] text-rose-600/70 font-medium">Top country: India</p>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Audience Growth</span>
                        <span className="text-xs font-bold text-emerald-600">92% Engagement</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" style={{ width: '92%' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const RoyaltyOverview = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-xl">
                        <TrendingUp className="text-emerald-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Royalty Overview</h4>
                </div>
                <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-black">
                    Live
                </div>
            </div>
            <div className="text-center py-4">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em] mb-1">Unpaid Royalties</p>
                <h2 className="text-4xl font-black text-gray-900 mb-2">₹18,450.00</h2>
                <p className="text-xs text-emerald-600 font-medium flex items-center justify-center gap-1">
                    <TrendingUp size={12} /> +12.5% from last payout
                </p>
            </div>
            <button className="w-full mt-6 py-3 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-2xl transition-all shadow-lg shadow-gray-200">
                Request Payout
            </button>
        </div>
    );
};

export const CollaborationRequests = () => {
    const requests = [
        { id: 1, artist: 'Yogi Raj', genre: 'Instrumental', time: '2h ago', avatar: 'YR' },
        { id: 2, artist: 'Smt. Kavita', genre: 'Devotional', time: '1d ago', avatar: 'SK' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl">
                        <Mic2 className="text-indigo-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Collaborations</h4>
                </div>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-lg font-bold">2 Pending</span>
            </div>
            <div className="space-y-3">
                {requests.map((req) => (
                    <div key={req.id} className="p-3 rounded-2xl bg-gray-50 flex items-center gap-3 group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                            {req.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{req.artist}</h5>
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{req.genre} • {req.time}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="p-2 bg-white text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-gray-100">
                                <Plus className="rotate-45" size={16} />
                            </button>
                            <button className="p-2 bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all border border-gray-100">
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const ArtistReviews = () => {
    const reviews = [
        { id: 1, user: 'Devanand', rating: 5, comment: 'Divine music, perfectly captured the essence of Vedic chants.', track: 'Vedic Chants Vol. 1' },
        { id: 2, user: 'Sita Ram', rating: 4, comment: 'Soothing and peaceful. Looking forward to more.', track: 'Soulful Bhajans' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-50 rounded-xl">
                        <Star className="text-yellow-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Recent Feedback</h4>
                </div>
            </div>
            <div className="space-y-4">
                {reviews.map((rev) => (
                    <div key={rev.id} className="p-3 rounded-2xl bg-gray-50 transition-all hover:bg-white border border-transparent hover:border-gray-100">
                        <div className="flex justify-between items-start mb-2">
                            <h5 className="text-xs font-bold text-gray-900">{rev.user}</h5>
                            <div className="flex gap-0.5">
                                {[...Array(rev.rating)].map((_, i) => (
                                    <Star key={i} size={10} className="text-yellow-500" fill="currentColor" />
                                ))}
                            </div>
                        </div>
                        <p className="text-[10px] text-gray-500 italic mb-2 line-clamp-2">"{rev.comment}"</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{rev.track}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ArtistWidgets = ({ widget }) => {
    switch (widget) {
        case 'ReleaseMusic':
            return <ReleaseMusic />;
        case 'ListenerAnalytics':
            return <ListenerAnalytics />;
        case 'RoyaltyOverview':
            return <RoyaltyOverview />;
        case 'CollaborationRequests':
            return <CollaborationRequests />;
        case 'Reviews':
            return <ArtistReviews />;
        default:
            return null;
    }
};

export default ArtistWidgets;
