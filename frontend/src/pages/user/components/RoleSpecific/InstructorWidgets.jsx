import React from 'react';
import { Users, BookOpen, Clock, MessageSquare, Star, ArrowRight, Play, Calendar, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';

export const StudentEngagement = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <Users className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Student Engagement</h4>
                </div>
                <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-black">
                    84% Active
                </div>
            </div>
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-blue-50/50">
                        <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">Total Students</p>
                        <h5 className="text-xl font-black text-blue-900">1,248</h5>
                        <p className="text-[10px] text-blue-600/70 font-medium">+12% this week</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/50">
                        <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-1">Avg. Score</p>
                        <h5 className="text-xl font-black text-emerald-900">76%</h5>
                        <p className="text-[10px] text-emerald-600/70 font-medium">Above platform average</p>
                    </div>
                </div>
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Course Progress Avg.</span>
                        <span className="text-xs font-bold text-blue-600">62% Completion</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full transition-all duration-1000" style={{ width: '62%' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const CoursePerformance = () => {
    const topCourses = [
        { id: 1, title: 'Basics of Sanskrit', students: 450, revenue: '₹45,000', trend: '+15%' },
        { id: 2, title: 'Yoga Sutra Mastery', students: 280, revenue: '₹84,000', trend: '+8%' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl">
                        <BookOpen className="text-indigo-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Course Performance</h4>
                </div>
                <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                    Manage <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {topCourses.map((course) => (
                    <div key={course.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start mb-3">
                            <h5 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{course.title}</h5>
                            <span className="text-[10px] font-black text-emerald-600">{course.trend}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                            <div className="flex items-center gap-4">
                                <span>{course.students} Students</span>
                                <span>{course.revenue} Earnings</span>
                            </div>
                            <TrendingUp size={12} className="text-emerald-500" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const PendingReviews = () => {
    const pendingItems = [
        { id: 1, type: 'Assignment', title: 'Meditation Techniques', student: 'Amit R.', time: '3h ago' },
        { id: 2, type: 'Exam', title: 'Gita Ch. 2 Quiz', student: 'Priya S.', time: '5h ago' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 rounded-xl">
                        <AlertCircle className="text-amber-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Pending Reviews</h4>
                </div>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-lg font-bold">12 Total</span>
            </div>
            <div className="space-y-3">
                {pendingItems.map((item) => (
                    <div key={item.id} className="p-3 rounded-2xl bg-gray-50 flex items-center gap-3 group hover:bg-white border border-transparent hover:border-gray-100 transition-all cursor-pointer">
                        <div className={`p-2 rounded-xl ${item.type === 'Assignment' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
                            {item.type === 'Assignment' ? <BookOpen size={16} /> : <CheckCircle size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-bold text-gray-900 uppercase tracking-tight line-clamp-1">{item.title}</h5>
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{item.student} • {item.time}</p>
                        </div>
                        <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                            <ArrowRight size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const StudentMessages = () => {
    const messages = [
        { id: 1, from: 'Devanand', text: 'Where can I find additional resources for Sanskrit grammar?', time: '20m ago', avatar: 'DN', unread: true },
        { id: 2, from: 'Sita Ram', text: 'I am finding Lesson 4 difficult, can we discuss it?', time: '2h ago', avatar: 'SR', unread: false },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <MessageSquare className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Direct Messages</h4>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold">4 New</span>
            </div>
            <div className="space-y-2">
                {messages.map((msg) => (
                    <div key={msg.id} className={`p-3 rounded-2xl flex gap-3 items-center transition-colors cursor-pointer ${msg.unread ? 'bg-blue-50/50 hover:bg-blue-50' : 'hover:bg-gray-50'}`}>
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold ring-2 ring-white">
                            {msg.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-0.5">
                                <h5 className="font-bold text-gray-900 text-xs uppercase tracking-tight">{msg.from}</h5>
                                <span className="text-[9px] text-gray-400 font-medium">{msg.time}</span>
                            </div>
                            <p className="text-[11px] text-gray-500 line-clamp-1 italic">"{msg.text}"</p>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-3 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2">
                Open Instructor Support
            </button>
        </div>
    );
};

export const UpcomingSessions = () => {
    const sessions = [
        { id: 1, title: 'Vedic Chanting Basics (Live)', time: '7:00 PM', date: 'Today', attendees: 45 },
        { id: 2, title: 'Advanced Yoga Q&A', time: '11:00 AM', date: 'Tomorrow', attendees: 12 },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-50 rounded-xl">
                        <Calendar className="text-rose-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Live Sessions</h4>
                </div>
                <button className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-all">
                    <Clock size={18} />
                </button>
            </div>
            <div className="space-y-4">
                {sessions.map((session) => (
                    <div key={session.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h5 className="font-bold text-gray-900 text-sm uppercase tracking-tight">{session.title}</h5>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{session.date} • {session.time}</p>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] font-black text-rose-600">
                                <Users size={10} /> {session.attendees}
                            </div>
                        </div>
                        <button className="w-full mt-2 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all">
                            Start Session
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const InstructorWidgets = ({ widget }) => {
    switch (widget) {
        case 'StudentEngagement':
            return <StudentEngagement />;
        case 'CoursePerformance':
            return <CoursePerformance />;
        case 'PendingReviews':
            return <PendingReviews />;
        case 'StudentMessages':
            return <StudentMessages />;
        case 'UpcomingSessions':
            return <UpcomingSessions />;
        default:
            return null;
    }
};

export default InstructorWidgets;
