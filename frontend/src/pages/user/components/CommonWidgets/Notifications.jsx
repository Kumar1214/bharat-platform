import React from 'react';
import { Bell, Check, MessageSquare, ShoppingBag, BookOpen, Star } from 'lucide-react';

const Notifications = ({ notifications = null }) => {
    const dummyNotifications = [
        {
            id: 1,
            title: 'Welcome to Bharat!',
            message: 'Complete your profile to get personalized recommendations.',
            type: 'system',
            time: '2 hours ago',
            read: false,
            // icon: Bell, // Component icon passing not ideal in array if not imported correctly
            color: 'blue'
        },
        {
            id: 2,
            title: 'New Message',
            message: 'You have a message from Instructor Rajesh.',
            type: 'message',
            time: '5 hours ago',
            read: false,
            color: 'purple'
        },
        {
            id: 3,
            title: 'Course Update',
            message: 'A new lesson was added to "Vedic Mathematics".',
            type: 'course',
            time: 'Yesterday',
            read: true,
            color: 'green'
        }
    ];

    const list = notifications || dummyNotifications;

    const getColorClasses = (color) => {
        const classes = {
            blue: 'bg-blue-100 text-blue-600',
            purple: 'bg-purple-100 text-purple-600',
            green: 'bg-green-100 text-green-600',
            orange: 'bg-orange-100 text-orange-600'
        };
        return classes[color] || classes.blue;
    };

    const getIcon = (type) => {
        switch (type) {
            case 'message': return <MessageSquare size={20} />;
            case 'course': return <BookOpen size={20} />;
            default: return <Bell size={20} />;
        }
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-500 rounded-lg text-white">
                        <Bell size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Notifications</h3>
                </div>
                <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700">Mark all read</button>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="divide-y divide-gray-50">
                    {list.map((item) => {
                        return (
                            <div key={item.id} className={`p-6 hover:bg-gray-50 transition-colors cursor-pointer relative group ${!item.read ? 'bg-indigo-50/20' : ''}`}>
                                {!item.read && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600"></div>
                                )}
                                <div className="flex gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${getColorClasses(item.color)}`}>
                                        {getIcon(item.type)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className="font-bold text-gray-900 leading-none">{item.title}</h4>
                                            <span className="text-xs text-gray-400 font-medium">{item.time}</span>
                                        </div>
                                        <p className="text-sm text-gray-500 line-clamp-2">{item.message}</p>
                                    </div>
                                </div>
                                <div className="absolute right-6 bottom-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-indigo-600">
                                        <Check size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="px-8 py-5 bg-gray-50/50 border-t border-gray-50">
                <button className="w-full text-center text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors">
                    View All Notifications
                </button>
            </div>
        </div>
    );
};

export default Notifications;
