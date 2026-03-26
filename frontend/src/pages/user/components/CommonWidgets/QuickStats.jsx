import React from 'react';
import { Wallet, Activity, TrendingUp, Bell } from 'lucide-react';

const QuickStats = ({ stats }) => {
    const defaultStats = [
        {
            label: 'Wallet Balance',
            value: `₹${stats?.walletBalance || '0.00'}`,
            icon: Wallet,
            color: 'blue',
            trend: stats?.walletTrend || '+0%'
        },
        {
            label: 'Monthly Activity',
            value: stats?.monthlyActivity || '0h',
            icon: Activity,
            color: 'purple',
            trend: stats?.activityTrend || '+0%'
        },
        {
            label: 'Performance',
            value: stats?.performance || '+0%',
            icon: TrendingUp,
            color: 'orange',
            trend: stats?.performanceTrend || '+0%'
        },
        {
            label: 'Notifications',
            value: stats?.unreadNotifications || '0 New',
            icon: Bell,
            color: 'green',
            trend: 'Recent'
        }
    ];

    const getColorClasses = (color) => {
        const classes = {
            blue: 'bg-blue-50 text-blue-600',
            purple: 'bg-purple-50 text-purple-600',
            orange: 'bg-orange-50 text-orange-600',
            green: 'bg-green-50 text-green-600'
        };
        return classes[color] || classes.blue;
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {defaultStats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <div key={index} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:border-indigo-100 group">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl transition-colors ${getColorClasses(stat.color)} group-hover:bg-indigo-600 group-hover:text-white`}>
                                <Icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${stat.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'}`}>
                                {stat.trend}
                            </span>
                            <span className="text-xs text-gray-400">vs last period</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default QuickStats;
