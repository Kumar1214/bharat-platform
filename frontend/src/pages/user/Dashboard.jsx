import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { DASHBOARD_CONFIG, USER_ROLES } from '../../config/userRoles';
import DashboardLayout from '../../layout/DashboardLayout';
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    Award,
    Heart,
    ShoppingBag,
    MessageSquare,
    BarChart3,
    Package,
    Mail,
    Wallet,
    Star,
    Tag,
    Stethoscope,
    Users,
    Leaf,
    Calendar,
    Music,
    Disc,
    Mic2,
    Book,
    Sparkles
} from 'lucide-react';

// Common Widgets
import QuickStats from './components/CommonWidgets/QuickStats';
import Notifications from './components/CommonWidgets/Notifications';
import WalletOverview from './components/CommonWidgets/WalletOverview';
import ActivityFeed from './components/CommonWidgets/ActivityFeed';

// Role Specific Widgets
import RoleSpecificWidgets from './components/RoleSpecific';

// Icon Map for Menu Items
const iconMap = {
    '📚': BookOpen,
    '📝': FileText,
    '🎓': Award,
    '❤️': Heart,
    '🛒': ShoppingBag,
    '💬': MessageSquare,
    '📊': BarChart3,
    '📦': Package,
    '📬': Mail,
    '💰': Wallet,
    '⭐': Star,
    '🏷️': Tag,
    '🐄': LayoutDashboard, // Replace with Cow icon if available
    '🏥': Stethoscope,
    '👥': Users,
    '🌿': Leaf,
    '📅': Calendar,
    '🎵': Music,
    '📀': Disc,
    '🎤': Mic2,
    '📖': Book,
    '🔮': Sparkles
};

const UnifiedDashboard = () => {
    const { user } = useAuth();
    const role = user?.role?.toLowerCase() || USER_ROLES.LEARNER;
    const config = DASHBOARD_CONFIG[role] || DASHBOARD_CONFIG[USER_ROLES.LEARNER];

    const menuItems = config.menuItems.map(item => ({
        ...item,
        icon: iconMap[item.icon] || LayoutDashboard
    }));

    // Mock data for common metrics
    const statsData = {
        walletBalance: '12,450.00',
        walletTrend: '+2.5%',
        monthlyActivity: '24h',
        activityTrend: '+15%',
        performance: '88%',
        performanceTrend: '+5%',
        unreadNotifications: '3 New'
    };

    const walletData = {
        balance: '12,450.00',
        earnings: '15,200.00',
        spent: '2,750.00'
    };

    return (
        <DashboardLayout
            menuItems={menuItems}
            sidebarTitle="Bharat"
            title={`Welcome back, ${user?.name || 'User'}!`}
            subtitle={`You are logged in as ${config.name}`}
        >
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Common Quick Stats */}
                <QuickStats stats={statsData} />

                {/* Main Content Grid: Role Widgets + Side Panels */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Role Specific Widgets (Takes 2 columns on XL) */}
                    <div className="xl:col-span-2 space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-2xl font-bold text-gray-900">Your Highlights</h3>
                            <div className="text-sm font-medium text-gray-400">Primary focus for {config.name}</div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {config.widgets.slice(1).map((widget, index) => (
                                <RoleSpecificWidgets key={index} widget={widget} role={role} />
                            ))}
                        </div>

                        {/* Secondary Activity Section */}
                        <ActivityFeed />
                    </div>

                    {/* Side Panels: Wallet & Notifications */}
                    <div className="space-y-8">
                        <WalletOverview walletData={walletData} />
                        <Notifications />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default UnifiedDashboard;

