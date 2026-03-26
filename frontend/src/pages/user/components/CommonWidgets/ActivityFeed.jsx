import React from 'react';
import { Activity, Clock, ChevronRight } from 'lucide-react';

const ActivityFeed = ({ activities = null }) => {
    const dummyActivities = [
        {
            id: 1,
            user: 'You',
            action: 'purchased',
            target: 'Vedic Math Level 1',
            time: '2 hours ago',
            type: 'purchase'
        },
        {
            id: 2,
            user: 'Instructor Rajesh',
            action: 'uploaded',
            target: 'New Lecture on Astrology',
            time: '5 hours ago',
            type: 'update'
        },
        {
            id: 3,
            user: 'You',
            action: 'completed',
            target: 'Quiz: Basics of Ayurveda',
            time: 'Yesterday',
            type: 'completion'
        },
        {
            id: 4,
            user: 'Bharat',
            action: 'announced',
            target: 'Platform Maintenance Schedule',
            time: '2 days ago',
            type: 'announcement'
        }
    ];

    const list = activities || dummyActivities;

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500 rounded-lg text-white">
                        <Activity size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
                </div>
                <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700">Filter</button>
            </div>

            <div className="p-0">
                <div className="divide-y divide-gray-50">
                    {list.map((item) => (
                        <div key={item.id} className="p-6 hover:bg-gray-50 transition-all cursor-pointer group">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                                        <Clock size={16} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-900 font-medium">
                                            <span className="font-bold">{item.user}</span> {item.action} <span className="font-bold text-indigo-600">{item.target}</span>
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">{item.time}</p>
                                    </div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ChevronRight size={18} className="text-gray-300" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="px-8 py-5 border-t border-gray-50 bg-gray-50/30">
                <button className="w-full text-center text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                    View Full Audit Log
                </button>
            </div>
        </div>
    );
};

export default ActivityFeed;
