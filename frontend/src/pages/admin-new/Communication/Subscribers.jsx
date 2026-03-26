import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { useData } from '../../../context/useData';
import { Mail, MailX, RefreshCw, UserCheck, UserX, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const Subscribers = () => {
    const { users, refreshUsers } = useData();
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all'); // 'all' | 'subscribed' | 'unsubscribed'
    const [search, setSearch] = useState('');
    const [stats, setStats] = useState({ total: 0, subscribed: 0, unsubscribed: 0 });

    useEffect(() => {
        if (!users || users.length === 0) {
            refreshUsers();
        }
    }, []);

    useEffect(() => {
        if (users && users.length > 0) {
            const subscribedCount = users.filter(u => u.isEmailSubscribed !== false).length;
            setStats({
                total: users.length,
                subscribed: subscribedCount,
                unsubscribed: users.length - subscribedCount
            });
        }
    }, [users]);

    const toggleSubscription = async (user) => {
        const newState = user.isEmailSubscribed === false;
        const action = newState ? 'subscribe' : 'unsubscribe';

        const result = await Swal.fire({
            title: `${newState ? 'Re-subscribe' : 'Unsubscribe'} ${user.name}?`,
            text: newState
                ? 'This user will start receiving marketing emails again.'
                : 'This user will no longer receive marketing emails.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: newState ? '#10B981' : '#EF4444',
            confirmButtonText: `Yes, ${action}`
        });

        if (!result.isConfirmed) return;

        try {
            setLoading(true);
            await api.put(`/v1/admin/users/${user.id}`, { isEmailSubscribed: newState });
            toast.success(`${user.name} ${newState ? 're-subscribed' : 'unsubscribed'}`);
            await refreshUsers();
        } catch (error) {
            toast.error(`Failed to ${action}`);
            console.error('Toggle subscription error:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = (users || [])
        .filter(u => {
            if (filter === 'subscribed') return u.isEmailSubscribed !== false;
            if (filter === 'unsubscribed') return u.isEmailSubscribed === false;
            return true;
        })
        .filter(u => {
            if (!search) return true;
            const s = search.toLowerCase();
            const userName = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || '';
            const userEmail = u.email || '';
            return userName.toLowerCase().includes(s) || userEmail.toLowerCase().includes(s);
        });

    if (loading) return <div className="p-8">Loading subscribers...</div>;

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Mail className="text-blue-600" /> Email Subscribers
                    </h1>
                    <p className="text-gray-500">Manage email subscription preferences for all users</p>
                </div>
                <button onClick={fetchUsers} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <RefreshCw size={18} />
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                    <div className="text-sm text-gray-500">Total Users</div>
                    <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                </div>
                <div className="bg-white rounded-xl border border-green-200 p-4 shadow-sm">
                    <div className="text-sm text-green-600 flex items-center gap-1"><UserCheck size={14} /> Subscribed</div>
                    <div className="text-2xl font-bold text-green-700">{stats.subscribed}</div>
                </div>
                <div className="bg-white rounded-xl border border-red-200 p-4 shadow-sm">
                    <div className="text-sm text-red-600 flex items-center gap-1"><UserX size={14} /> Unsubscribed</div>
                    <div className="text-2xl font-bold text-red-700">{stats.unsubscribed}</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap">
                <div className="flex bg-gray-100 rounded-lg p-1">
                    {['all', 'subscribed', 'unsubscribed'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-white text-[#0c2d50] shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1.5 flex-1 max-w-xs">
                    <Search size={16} className="text-gray-400 mr-2" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                        className="outline-none text-sm flex-1"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">User</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{user.name}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.isEmailSubscribed !== false ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                <UserCheck size={12} /> Subscribed
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                <MailX size={12} /> Unsubscribed
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => toggleSubscription(user)}
                                            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${user.isEmailSubscribed !== false
                                                ? 'text-red-600 hover:bg-red-50 border border-red-200'
                                                : 'text-green-600 hover:bg-green-50 border border-green-200'
                                                }`}
                                        >
                                            {user.isEmailSubscribed !== false ? 'Unsubscribe' : 'Re-subscribe'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                        <MailX className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                                        <p>No users found matching your filter.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Subscribers;
