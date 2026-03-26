import React from 'react';
import { LayoutDashboard, Heart, BarChart3, Package, Calendar, ArrowRight, TrendingUp, AlertCircle, Users, CheckCircle2 } from 'lucide-react';

export const CowManagement = () => {
    const cows = [
        { id: 1, name: 'Gauri', breed: 'Gir', health: 'Excellent', lastCheckup: 'Feb 10', adoptionStatus: 'Adopted' },
        { id: 2, name: 'Nandini', breed: 'Sahiwal', health: 'Good', lastCheckup: 'Feb 08', adoptionStatus: 'Available' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-50 rounded-xl">
                        <LayoutDashboard className="text-orange-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Cow Management</h4>
                </div>
                <button className="text-sm font-medium text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors">
                    Manage All <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {cows.map((cow) => (
                    <div key={cow.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h5 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">{cow.name} ({cow.breed})</h5>
                                <p className="text-xs text-gray-500 font-medium">Last Checkup: {cow.lastCheckup}</p>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${cow.adoptionStatus === 'Adopted' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                                {cow.adoptionStatus}
                            </span>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${cow.health === 'Excellent' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                <span className="text-[10px] text-gray-500 font-bold uppercase">Health: {cow.health}</span>
                            </div>
                            <button className="text-xs font-bold text-white bg-orange-600 px-3 py-1.5 rounded-xl hover:bg-orange-700 transition-colors">
                                Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const DonationOverview = () => {
    const RecentDonations = [
        { id: 1, user: 'Rahul Sharma', amount: '5,000', for: 'Gauri (Monthly)', time: '2h ago' },
        { id: 2, user: 'Amit Patel', amount: '2,500', for: 'General Feed', time: '5h ago' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-xl">
                        <Heart className="text-emerald-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Donation Overview</h4>
                </div>
                <div className="flex items-center gap-1 text-emerald-600">
                    <TrendingUp size={16} />
                    <span className="text-xs font-bold">+12%</span>
                </div>
            </div>
            <div className="space-y-4">
                {RecentDonations.map((donation) => (
                    <div key={donation.id} className="flex gap-4 items-center p-3 rounded-2xl hover:bg-gray-50 transition-colors cursor-pointer border border-transparent hover:border-gray-100">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                            {donation.user.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h5 className="font-bold text-gray-900 text-sm line-clamp-1">{donation.user}</h5>
                            <p className="text-[10px] text-gray-500 font-medium">{donation.for}</p>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-gray-900 font-mono">₹{donation.amount}</div>
                            <div className="text-[10px] text-gray-400 font-medium">{donation.time}</div>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-2xl transition-all">
                View All Donations
            </button>
        </div>
    );
};

export const VisitorStats = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <Users className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Visitor Statistics</h4>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-50">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">Today</p>
                    <div className="text-2xl font-extrabold text-blue-900">42</div>
                    <p className="text-[10px] text-blue-400 mt-1 font-medium">8 scheduled visits</p>
                </div>
                <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-50">
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1">Weekly</p>
                    <div className="text-2xl font-extrabold text-indigo-900">284</div>
                    <p className="text-[10px] text-indigo-400 mt-1 font-medium">+15% vs last week</p>
                </div>
            </div>
            <div className="mt-4 p-3 rounded-2xl bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span className="text-xs font-medium text-gray-600">Pending Approvals</span>
                </div>
                <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-lg shadow-sm">3</span>
            </div>
        </div>
    );
};

export const InventoryAlerts = () => {
    const alerts = [
        { id: 1, item: 'Fodder (Dry)', status: 'Low', remaining: '2 days', color: 'text-amber-600', bg: 'bg-amber-50' },
        { id: 2, item: 'Vaccines (Gir)', status: 'Critical', remaining: '5 units', color: 'text-rose-600', bg: 'bg-rose-50' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-rose-50 rounded-xl">
                    <AlertCircle className="text-rose-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Inventory Alerts</h4>
            </div>
            <div className="space-y-3">
                {alerts.map((alert) => (
                    <div key={alert.id} className={`p-4 rounded-2xl ${alert.bg} border border-transparent hover:border-white transition-all`}>
                        <div className="flex justify-between items-center">
                            <h5 className={`font-bold text-sm ${alert.color}`}>{alert.item}</h5>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${alert.color.replace('text', 'bg')}/10`}>
                                {alert.status}
                            </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-500">Remaining: {alert.remaining}</span>
                            <button className="text-[10px] font-bold text-rose-600 hover:underline px-2 py-1 bg-white/50 rounded-lg">Order Now</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const UpcomingEvents = () => {
    const events = [
        { id: 1, title: 'Go-Seva Workshop', date: 'Sunday, 10 AM', participants: 12, type: 'Workshop' },
        { id: 2, title: 'Monthly Donation Drive', date: 'Feb 20', participants: 45, type: 'Event' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 rounded-xl">
                        <Calendar className="text-purple-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Upcoming Events</h4>
                </div>
            </div>
            <div className="space-y-4">
                {events.map((event) => (
                    <div key={event.id} className="p-3 rounded-2xl bg-gray-50 flex gap-4 items-center">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex flex-col items-center justify-center font-bold">
                            <div className="text-[8px] uppercase">{event.date.split(',')[0]}</div>
                            <div className="text-sm">15</div>
                        </div>
                        <div className="flex-1">
                            <h5 className="text-xs font-bold text-gray-900 line-clamp-1">{event.title}</h5>
                            <p className="text-[10px] text-gray-400 font-medium">{event.participants} Participants</p>
                        </div>
                        <button className="p-1.5 bg-white rounded-lg text-purple-600 shadow-sm hover:shadow-md transition-all">
                            <ArrowRight size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const GaushalaWidgets = ({ widget }) => {
    switch (widget) {
        case 'CowManagement':
            return <CowManagement />;
        case 'DonationOverview':
            return <DonationOverview />;
        case 'VisitorStats':
            return <VisitorStats />;
        case 'InventoryAlerts':
            return <InventoryAlerts />;
        case 'UpcomingEvents':
            return <UpcomingEvents />;
        default:
            return null;
    }
};

export default GaushalaWidgets;
