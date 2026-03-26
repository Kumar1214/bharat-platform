import React from 'react';
import { CreditCard, ArrowUpRight, ArrowDownLeft, History } from 'lucide-react';

const WalletOverview = ({ walletData }) => {
    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gradient-to-r from-indigo-50/30 to-transparent">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 rounded-lg text-white">
                        <CreditCard size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Wallet Overview</h3>
                </div>
                <button className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                    <History size={20} className="text-gray-400" />
                </button>
            </div>

            <div className="p-8 flex-1">
                <div className="mb-8">
                    <p className="text-sm text-gray-500 font-medium mb-1">Total Balance</p>
                    <div className="flex items-baseline gap-2">
                        <h2 className="text-4xl font-extrabold text-gray-900">₹{walletData?.balance || '0.00'}</h2>
                        <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-lg">+2.5%</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2 text-green-600 mb-2">
                            <ArrowUpRight size={16} />
                            <span className="text-xs font-bold uppercase tracking-wider">Earnings</span>
                        </div>
                        <p className="text-xl font-bold text-gray-900">₹{walletData?.earnings || '0.00'}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2 text-red-600 mb-2">
                            <ArrowDownLeft size={16} />
                            <span className="text-xs font-bold uppercase tracking-wider">Spent</span>
                        </div>
                        <p className="text-xl font-bold text-gray-900">₹{walletData?.spent || '0.00'}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <button className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98]">
                        Withdraw Funds
                    </button>
                    <button className="w-full py-3 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-all">
                        Transaction History
                    </button>
                </div>
            </div>

            <div className="px-8 py-4 bg-gray-50/50 border-t border-gray-50">
                <p className="text-xs text-center text-gray-400 font-medium">
                    Secured by Bharat Pay • Next Payout: Feb 15
                </p>
            </div>
        </div>
    );
};

export default WalletOverview;
