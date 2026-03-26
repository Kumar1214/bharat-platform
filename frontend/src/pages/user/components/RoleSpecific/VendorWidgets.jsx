import React from 'react';
import { Package, TrendingUp, AlertTriangle, Star, MessageCircle, ArrowRight, Clock, CheckCircle, ShoppingCart, DollarSign } from 'lucide-react';

export const PendingOrders = () => {
    const orders = [
        { id: 'ORD-8821', customer: 'John Doe', amount: '₹2,450', time: '2h ago', status: 'Processing' },
        { id: 'ORD-8819', customer: 'Sarah Miller', amount: '₹1,200', time: '5h ago', status: 'Packaging' },
        { id: 'ORD-8815', customer: 'Deepak Rao', amount: '₹4,800', time: 'Yesterday', status: 'Processing' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-50 rounded-xl">
                        <ShoppingCart className="text-orange-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Pending Orders</h4>
                </div>
                <button className="text-sm font-medium text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors">
                    View All <ArrowRight size={16} />
                </button>
            </div>
            <div className="space-y-4">
                {orders.map((order) => (
                    <div key={order.id} className="p-4 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 transition-all group">
                        <div className="flex justify-between items-start">
                            <div>
                                <h5 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{order.customer}</h5>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{order.id} • {order.time}</p>
                            </div>
                            <span className="text-sm font-bold text-gray-900">{order.amount}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded font-bold uppercase">{order.status}</span>
                            <button className="text-xs font-bold text-white bg-orange-600 px-3 py-1.5 rounded-xl hover:bg-orange-700 transition-colors">
                                Ship Now
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const SalesOverview = () => {
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-xl">
                        <TrendingUp className="text-emerald-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Sales Overview</h4>
                </div>
            </div>
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-500">Weekly Target</span>
                        <span className="text-sm font-bold text-emerald-600">₹45,000 / ₹50,000</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" style={{ width: '90%' }}></div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50/50">
                        <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-1">Today</p>
                        <h5 className="text-xl font-black text-emerald-900">₹8,450</h5>
                        <p className="text-[10px] text-emerald-600/70 font-medium">+12% from yesterday</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-indigo-50/50">
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">Monthly</p>
                        <h5 className="text-xl font-black text-indigo-900">₹1.2L</h5>
                        <p className="text-[10px] text-indigo-600/70 font-medium">On track for growth</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const LowStockAlerts = () => {
    const products = [
        { id: 1, name: 'Handcrafted Brass Diya', stock: 3, status: 'Critical' },
        { id: 2, name: 'Organic Cotton Yoga Mat', stock: 8, status: 'Low' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-rose-50 rounded-xl">
                    <AlertTriangle className="text-rose-600" size={20} />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Inventory Alerts</h4>
            </div>
            <div className="space-y-3">
                {products.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl bg-rose-50/30 border border-rose-100/50">
                        <div>
                            <h5 className="text-sm font-bold text-gray-900 line-clamp-1">{item.name}</h5>
                            <p className={`text-[10px] font-bold uppercase ${item.status === 'Critical' ? 'text-rose-600' : 'text-orange-600'}`}>
                                Only {item.stock} left in stock
                            </p>
                        </div>
                        <button className="p-2 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors">
                            <Package size={18} />
                        </button>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-bold rounded-2xl transition-colors">
                Restock All
            </button>
        </div>
    );
};

export const VendorReviews = () => {
    const reviews = [
        { id: 1, user: 'Amit S.', rating: 5, comment: 'Product quality is excellent. Delivered on time.', product: 'Sacred Ganga Jal' },
        { id: 2, user: 'Priya K.', rating: 4, comment: 'Very beautiful, but packaging could be better.', product: 'Brass Ganesha' },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-50 rounded-xl">
                        <Star className="text-yellow-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Recent Reviews</h4>
                </div>
                <div className="flex items-center gap-1 text-yellow-600">
                    <span className="text-sm font-black">4.8</span>
                    <Star size={14} fill="currentColor" />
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
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{rev.product}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const VendorMessages = () => {
    const messages = [
        { id: 1, from: 'Rahul M.', text: 'Is this item available in bulk?', time: '1h ago', avatar: 'RM', unread: true },
        { id: 2, from: 'Simran J.', text: 'Can you provide faster shipping for order #ORD-8819?', time: '3h ago', avatar: 'SJ', unread: false },
    ];

    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <MessageCircle className="text-blue-600" size={20} />
                    </div>
                    <h4 className="text-lg font-bold text-gray-900">Customer Queries</h4>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold">New</span>
            </div>
            <div className="space-y-3">
                {messages.map((msg) => (
                    <div key={msg.id} className={`p-3 rounded-2xl flex gap-3 items-center transition-colors cursor-pointer ${msg.unread ? 'bg-blue-50/50 hover:bg-blue-50' : 'hover:bg-gray-50'}`}>
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                            {msg.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center mb-0.5">
                                <h5 className="font-bold text-gray-900 text-sm">{msg.from}</h5>
                                <span className="text-[9px] text-gray-400 font-medium">{msg.time}</span>
                            </div>
                            <p className="text-[11px] text-gray-500 line-clamp-1">{msg.text}</p>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-2xl transition-colors">
                Go to Inbox
            </button>
        </div>
    );
};

const VendorWidgets = ({ widget }) => {
    switch (widget) {
        case 'PendingOrders':
            return <PendingOrders />;
        case 'SalesOverview':
            return <SalesOverview />;
        case 'LowStockAlerts':
            return <LowStockAlerts />;
        case 'Reviews':
            return <VendorReviews />;
        case 'Messages':
            return <VendorMessages />;
        default:
            return null;
    }
};

export default VendorWidgets;
