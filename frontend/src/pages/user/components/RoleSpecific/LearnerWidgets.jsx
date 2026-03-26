import React from 'react';
import { BookOpen, Calendar, Trophy, MessageSquare, ShoppingBag, ArrowRight, Clock, CheckCircle } from 'lucide-react';

export const ContinueLearning = () => {
    const courses = [
        { id: 1, title: 'Introduction to Vedic Wisdom', progress: 75, instructor: 'Swami Ji', nextLesson: 'Chapter 4: The Four Paths' },
        { id: 2, title: 'Advanced Yoga Practices', progress: 30, instructor: 'Yogi Raj', nextLesson: 'Pranayama Techniques' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl">
                        <BookOpen className="text-indigo-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Continue Learning</h4>
                </div>
                <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                    All Courses <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {courses.map((course) => (
                    <div key={course.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h5 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{course.title}</h5>
                                <p className="text-xs text-gray-500 font-medium">Instructor: {course.instructor}</p>
                            </div>
                            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
                            <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${course.progress}%` }}></div>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Clock size={12} className="text-gray-400" />
                                <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Next: {course.nextLesson}</span>
                            </div>
                            <button className="text-xs font-bold text-white bg-indigo-600 px-3 py-1.5 rounded-xl hover:bg-indigo-700 transition-colors">
                                Resume
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const UpcomingSessions = () => {
    const sessions = [
        { id: 1, title: 'Weekly Live Meditation', date: 'Tomorrow, 7:00 AM', type: 'Live', instructor: 'Swami V.' },
        { id: 2, title: 'Gita Chanting Workshop', date: 'Feb 15, 6:00 PM', type: 'Workshop', instructor: 'Dr. Sharma' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 rounded-xl">
                        <Calendar className="text-amber-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Upcoming Sessions</h4>
                </div>
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                    <Calendar size={18} />
                </button>
            </div>
            <div className="space-y-4">
                {sessions.map((session) => (
                    <div key={session.id} className="flex gap-4 items-center p-3 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex flex-col items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold uppercase leading-tight">Feb</span>
                            <span className="text-lg font-extrabold leading-tight">{session.id === 1 ? '13' : '15'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h5 className="font-bold text-gray-900 text-sm line-clamp-1">{session.title}</h5>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase">{session.type}</span>
                                <span className="text-[10px] text-gray-500 font-medium">{session.date}</span>
                            </div>
                        </div>
                        <button className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all">
                            <ArrowRight size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const Achievements = () => {
    const badges = [
        { id: 1, title: 'Fast Learner', icon: '⚡', color: 'bg-yellow-100 text-yellow-700', description: 'Completed 5 lessons in one day' },
        { id: 2, title: 'Gita Scholar', icon: '📖', color: 'bg-purple-100 text-purple-700', description: 'Scored 100% in Gita quiz' },
        { id: 3, title: 'Early Bird', icon: '🌅', color: 'bg-blue-100 text-blue-700', description: 'Attended 3 morning live sessions' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-50 rounded-xl">
                    <Trophy className="text-emerald-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Achievements</h4>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {badges.map((badge) => (
                    <div key={badge.id} className="p-3 rounded-2xl bg-gray-50 flex flex-col items-center text-center group cursor-help hover:bg-white hover:shadow-sm border border-transparent hover:border-emerald-100 transition-all">
                        <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">{badge.icon}</span>
                        <h5 className="text-[11px] font-bold text-gray-900 mb-0.5">{badge.title}</h5>
                        <p className="text-[9px] text-gray-400 font-medium line-clamp-2">{badge.description}</p>
                    </div>
                ))}
                <div className="p-3 rounded-2xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-center">
                    <span className="text-xl text-gray-200 mb-1">+5</span>
                    <span className="text-[10px] font-bold text-gray-300">More</span>
                </div>
            </div>
        </div>
    );
};

export const LearnerMessages = () => {
    const messages = [
        { id: 1, from: 'Swami V.', text: 'Great progress in your meditation course! Keep it up.', time: '2h ago', avatar: 'SV', unread: true },
        { id: 2, from: 'Platform Support', text: 'You have a new certificate available for download.', time: 'Yesterday', avatar: 'PS', unread: false },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <MessageSquare className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Messages</h4>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold">2 New</span>
            </div>
            <div className="space-y-2">
                {messages.map((msg) => (
                    <div key={msg.id} className={`p-3 rounded-2xl flex gap-3 items-center transition-colors cursor-pointer ${msg.unread ? 'bg-blue-50/50 hover:bg-blue-50' : 'hover:bg-gray-50'}`}>
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                            {msg.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-0.5">
                                <h5 className="font-bold text-gray-900 text-sm">{msg.from}</h5>
                                <span className="text-[10px] text-gray-400 font-medium">{msg.time}</span>
                            </div>
                            <p className="text-xs text-gray-500 line-clamp-1">{msg.text}</p>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-bold rounded-2xl transition-colors">
                Open Chat Console
            </button>
        </div>
    );
};

export const RecentOrders = () => {
    const orders = [
        { id: 'ORD-5421', item: 'Sacred Tulsi Mala', status: 'Delivered', date: 'Feb 10', price: '450' },
        { id: 'ORD-5418', item: 'Copper Lota (Set)', status: 'In Transit', date: 'Feb 11', price: '1,200' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-50 rounded-xl">
                        <ShoppingBag className="text-rose-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Recent Orders</h4>
                </div>
            </div>
            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h5 className="font-bold text-gray-900 text-sm">{order.item}</h5>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{order.id} • {order.date}</p>
                            </div>
                            <span className="text-xs font-bold text-gray-700">{order.price}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${order.status === 'Delivered' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                <span className={`text-[10px] font-bold uppercase ${order.status === 'Delivered' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.status}</span>
                            </div>
                            <button className="text-[10px] font-bold text-rose-600 hover:underline">Track</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const LearnerWidgets = ({ widget }) => {
    switch (widget) {
        case 'ContinueLearning':
            return <ContinueLearning />;
        case 'UpcomingSessions':
            return <UpcomingSessions />;
        case 'Achievements':
            return <Achievements />;
        case 'Messages':
            return <LearnerMessages />;
        case 'RecentOrders':
            return <RecentOrders />;
        default:
            return null;
    }
};

export default LearnerWidgets;
