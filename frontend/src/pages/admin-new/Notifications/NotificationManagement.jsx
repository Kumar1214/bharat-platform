import React, { useState, useEffect } from 'react';
import { Bell, Search, Filter, Trash2, CheckCircle, Plus, Send, X, RefreshCw } from 'lucide-react';
import { notificationService } from '../../../services/api';
import toast from 'react-hot-toast';

const NotificationManagement = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'system',
    priority: 'normal',
    targetAudience: 'all'
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getNotifications();
      if (res.data && res.data.success) {
        setNotifications(res.data.data || []);
      }
    } catch (error) {
      console.error('Fetch notifications error:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, isRead: true } : n
      ));
      toast.success('Marked as read');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        await notificationService.deleteNotification(id);
        setNotifications(notifications.filter(n => n.id !== id));
        toast.success('Notification deleted');
        if (selectedNotification?.id === id) setSelectedNotification(null);
      } catch (error) {
        toast.error('Failed to delete notification');
      }
    }
  };

  const handleCreateNotification = async () => {
    try {
      if (!newNotification.title || !newNotification.message) {
        toast.error('Title and message are required');
        return;
      }

      const res = await notificationService.broadcastNotification(newNotification);
      if (res.data && res.data.success) {
        toast.success('Notification broadcasted successfully');
        setOpenCreateDialog(false);
        setNewNotification({ title: '', message: '', type: 'system', priority: 'normal', targetAudience: 'all' });
        fetchNotifications();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to broadcast notification');
    }
  };

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || n.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 h-[calc(100vh-80px)] flex flex-col gap-6">
      {/* Header & Controls */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Bell className="text-blue-600" /> Notifications
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage system alerts and user notifications</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchNotifications}
            className="p-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </button>
          <button
            onClick={() => setOpenCreateDialog(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            <Plus size={18} /> Broadcast Alert
          </button>
        </div>
      </div>

      <div className="flex gap-6 flex-1 overflow-hidden">
        {/* Left List Panel */}
        <div className={`flex-[1.2] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ${selectedNotification ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-gray-100 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search alerts..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 outline-none cursor-pointer"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="system">System</option>
              <option value="promotion">Promotion</option>
              <option value="alert">Alert</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <Bell size={48} className="mb-4 opacity-50 text-gray-300" />
                <p>No notifications found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setSelectedNotification(n);
                      if (!n.isRead) handleMarkAsRead(n.id);
                    }}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors border-l-4 ${selectedNotification?.id === n.id ? 'bg-blue-50 border-blue-500' : 'border-transparent'} ${!n.isRead ? 'bg-white' : 'bg-gray-50/50'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h3 className={`text-sm text-gray-900 line-clamp-1 ${!n.isRead ? 'font-bold' : 'font-medium'}`}>
                        {n.title}
                      </h3>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                      {n.message}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider
                                        ${n.type === 'alert' ? 'bg-red-100 text-red-600' :
                          n.type === 'promotion' ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-600'}`}>
                        {n.type}
                      </span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className={`flex-[1.8] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col ${selectedNotification ? 'flex' : 'hidden md:flex'}`}>
          {selectedNotification ? (
            <>
              <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2.5 py-1 rounded-md text-xs uppercase font-bold tracking-wider
                                    ${selectedNotification.type === 'alert' ? 'bg-red-100 text-red-600' :
                        selectedNotification.type === 'promotion' ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-600'}`}>
                      {selectedNotification.type}
                    </span>
                    <span className="text-sm text-gray-500 border-l pl-3 border-gray-200">
                      {new Date(selectedNotification.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedNotification.title}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Target Audience: <span className="font-medium text-gray-700">{selectedNotification.metaData?.targetAudience || 'All Users'}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(selectedNotification.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Alert"
                  >
                    <Trash2 size={20} />
                  </button>
                  <button className="md:hidden p-2 text-gray-400 hover:text-gray-600" onClick={() => setSelectedNotification(null)}>
                    Back
                  </button>
                </div>
              </div>
              <div className="p-8 flex-1 overflow-y-auto">
                <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap text-[15px]">
                  {selectedNotification.message}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50">
              <div className="w-20 h-20 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center mb-6">
                <Bell size={32} className="text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Alert Details</h3>
              <p className="text-sm">Select a notification to view its full content.</p>
            </div>
          )}
        </div>
      </div>

      {/* Broadcast Modal */}
      {openCreateDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Send size={18} className="text-blue-600" /> Broadcast Alert
              </h3>
              <button onClick={() => setOpenCreateDialog(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="System Maintenance window..."
                  value={newNotification.title}
                  onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                    value={newNotification.type}
                    onChange={(e) => setNewNotification({ ...newNotification, type: e.target.value })}
                  >
                    <option value="system">System</option>
                    <option value="promotion">Promotion</option>
                    <option value="alert">Alert</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Audience</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                    value={newNotification.targetAudience}
                    onChange={(e) => setNewNotification({ ...newNotification, targetAudience: e.target.value })}
                  >
                    <option value="all">All Users</option>
                    <option value="vendors">Vendors Only</option>
                    <option value="instructors">Instructors Only</option>
                    <option value="learners">Learners Only</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Message</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-h-[100px] resize-y"
                  placeholder="Enter alert details..."
                  value={newNotification.message}
                  onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
                ></textarea>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setOpenCreateDialog(false)}
                className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNotification}
                className="px-4 py-2 text-sm font-medium bg-blue-600 rounded-lg text-white hover:bg-blue-700 shadow-sm cursor-pointer"
              >
                Send Broadcast
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationManagement;
