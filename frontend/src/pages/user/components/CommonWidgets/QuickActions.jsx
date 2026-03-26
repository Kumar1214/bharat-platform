import React from 'react';
import { Plus, BarChart3, MessageSquare, TrendingUp, Zap, FileText, Link } from 'lucide-react';

const QuickActions = ({ role }) => {
    const actionsByRole = {
        learner: [
            { label: 'Continue Learning', icon: Zap, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Take Quiz', icon: Plus, color: 'bg-blue-50 text-blue-600' },
            { label: 'Messages', icon: MessageSquare, color: 'bg-purple-50 text-purple-600' }
        ],
        vendor: [
            { label: 'Add Product', icon: Plus, color: 'bg-orange-50 text-orange-600' },
            { label: 'View Reports', icon: BarChart3, color: 'bg-blue-50 text-blue-600' },
            { label: 'Recent Orders', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' }
        ],
        gaushala_owner: [
            { label: 'Add Cow', icon: Plus, color: 'bg-amber-50 text-amber-600' },
            { label: 'Logs', icon: FileText, color: 'bg-blue-50 text-blue-600' },
            { label: 'Donation Link', icon: Link, color: 'bg-emerald-50 text-emerald-600' }
        ],
        artist: [
            { label: 'Upload Music', icon: Plus, color: 'bg-rose-50 text-rose-600' },
            { label: 'Analytics', icon: BarChart3, color: 'bg-indigo-50 text-indigo-600' },
            { label: 'Royalties', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' }
        ],
        instructor: [
            { label: 'Create Course', icon: Plus, color: 'bg-blue-50 text-blue-600' },
            { label: 'Live Session', icon: Zap, color: 'bg-purple-50 text-purple-600' },
            { label: 'Analytics', icon: BarChart3, color: 'bg-indigo-50 text-indigo-600' }
        ],
        author: [
            { label: 'New Book', icon: Plus, color: 'bg-purple-50 text-purple-600' },
            { label: 'Continue Writing', icon: Zap, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Sales Report', icon: TrendingUp, color: 'bg-amber-50 text-amber-600' }
        ],
        astrologer: [
            { label: 'New Slot', icon: Plus, color: 'bg-violet-50 text-violet-600' },
            { label: 'Requests', icon: MessageSquare, color: 'bg-blue-50 text-blue-600' },
            { label: 'AI Tools', icon: Zap, color: 'bg-indigo-50 text-indigo-600' }
        ]
    };

    const actions = actionsByRole[role?.toLowerCase()] || actionsByRole.learner;

    return (
        <div className="flex flex-wrap gap-4 mb-8">
            {actions.map((action, index) => (
                <button
                    key={index}
                    className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all active:scale-95 group"
                >
                    <div className={`p-2 rounded-xl ${action.color} group-hover:scale-110 transition-transform`}>
                        <action.icon size={20} />
                    </div>
                    <span className="text-sm font-bold text-gray-700">{action.label}</span>
                </button>
            ))}
        </div>
    );
};

export default QuickActions;
