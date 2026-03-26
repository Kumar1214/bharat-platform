import React, { useState, useEffect, useContext } from 'react';
import {
    Plus, Search, Filter, Edit2, Trash2, Video, Music, List, Clock,
    MoreVertical, PlayCircle, Image as ImageIcon, Upload, Youtube,
    CheckCircle, HelpCircle, FileText, X, Eye, TrendingUp, Share2, Bookmark,
    Radio
} from 'lucide-react';
import { FiRadio, FiCheckCircle, FiEdit, FiTrash2 } from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { useData } from '../../../context/useData';
import { DataContext } from '../../../context/DataContext';
import FormModal from '../../../components/admin/shared/FormModal';
import FileUploader from '../../../components/FileUploader';
import AnalyticsGrid from '../../../components/admin/analytics/AnalyticsGrid';
import TrendingChart from '../../../components/admin/analytics/TrendingChart';
import TrendingModal from '../../../components/admin/analytics/TrendingModal';

const parseArrayField = (field) => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    try {
        return JSON.parse(field);
    } catch (e) {
        console.error("Error parsing array field:", e);
        return [];
    }
};

const MeditationCard = ({ item, onEdit, onDelete }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-all">
        <div className="relative aspect-video">
            <img
                src={item.coverImage || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400'}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-2 right-2 flex gap-2">
                <button onClick={onEdit} className="p-2 bg-white/90 rounded-full text-gray-700 hover:text-purple-600 shadow-sm"><Edit2 size={16} /></button>
                <button onClick={onDelete} className="p-2 bg-white/90 rounded-full text-gray-700 hover:text-red-600 shadow-sm"><Trash2 size={16} /></button>
            </div>
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-[10px] rounded-md backdrop-blur-sm flex items-center gap-1">
                <Clock size={12} /> {item.duration}
            </div>
        </div>
        <div className="p-4">
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">{item.type}</span>
                <span className="text-[10px] px-2 py-0.5 bg-green-50 text-green-600 rounded-full">{item.difficulty}</span>
            </div>
            <h3 className="font-bold text-gray-900 line-clamp-1 mb-1">{item.title}</h3>
            <p className="text-xs text-gray-500 line-clamp-2 mb-3">{item.description}</p>
            <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-[10px] font-bold">
                    {item.instructor?.charAt(0) || 'G'}
                </div>
                <span className="text-xs text-gray-600 font-medium">{item.instructor || 'Bharat'}</span>
            </div>
        </div>
    </div>
);

const MeditationManagement = () => {
    const { meditation: userMeditation, loading, error, addMeditation, deleteMeditation, updateMeditation } = useData();
    const { getModuleAnalytics, getTrendingContent } = useContext(DataContext);
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [analytics, setAnalytics] = useState(null);
    const [trending, setTrending] = useState([]);
    const [showTrendingModal, setShowTrendingModal] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingSession, setEditingSession] = useState(null);
    const [activeTab, setActiveTab] = useState('basic');

    const [formData, setFormData] = useState({
        title: '', description: '', duration: '', difficulty: 'Beginner',
        type: 'Guided', audioUrl: '', videoUrl: '', instructor: '', coverImage: '',
        featured: false, sessions: [], mediaType: 'upload'
    });

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const data = await getModuleAnalytics('meditation');
                if (data) setAnalytics(data);
                const trendingData = await getTrendingContent('meditation', 10);
                if (trendingData) setTrending(trendingData);
            } catch (err) {
                console.error("Error fetching meditation analytics:", err);
            }
        };
        fetchAnalytics();
    }, [getModuleAnalytics, getTrendingContent]);

    const filteredMeditation = (userMeditation || []).filter(item =>
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.instructor?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const resetForm = () => {
        setFormData({
            title: '', description: '', duration: '', difficulty: 'Beginner',
            type: 'Guided', audioUrl: '', videoUrl: '', instructor: '', coverImage: '',
            featured: false, sessions: [], mediaType: 'upload'
        });
        setEditingSession(null);
        setActiveTab('basic');
    };

    const handleOpen = (mode, item = null) => {
        if (mode === 'edit' && item) {
            setEditingSession(item);
            setFormData({
                ...item,
                sessions: parseArrayField(item.sessions),
                mediaType: item.videoUrl?.includes('youtube') ? 'youtube' : 'upload'
            });
        } else {
            resetForm();
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        try {
            const { id, createdAt, updatedAt, ...payload } = formData;
            const promise = editingSession ? updateMeditation(editingSession.id, payload) : addMeditation(payload);
            await toast.promise(promise, {
                loading: 'Saving...',
                success: 'Saved successfully!',
                error: 'Failed to save'
            });
            setShowModal(false);
        } catch (err) { }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Delete this session?',
            text: "This action cannot be undone.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33'
        });
        if (result.isConfirmed) {
            try {
                await deleteMeditation(id);
                toast.success('Deleted');
            } catch (err) { toast.error('Delete failed'); }
        }
    };

    const getEmbedUrl = (url) => {
        if (!url) return '';
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : url;
    };

    return (
        <div className="space-y-6 p-6 pb-24">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Meditation Library</h2>
                    <p className="text-gray-500">Manage your meditation sessions, music, and series</p>
                </div>
                <button
                    onClick={() => handleOpen('add')}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 shadow-sm font-medium"
                >
                    <Plus size={20} /> Add New
                </button>
            </div>

            <AnalyticsGrid
                metrics={[
                    { title: 'Total Sessions', value: analytics?.totalItems || (userMeditation?.length || 0), icon: Music, color: 'indigo' },
                    { title: 'Total Listens', value: analytics?.overview?.totalViews || 0, icon: PlayCircle, color: 'blue' },
                    { title: 'Total Shares', value: analytics?.overview?.totalShares || 0, icon: Share2, color: 'green' },
                    { title: 'Total Bookmarks', value: analytics?.overview?.totalBookmarks || 0, icon: Bookmark, color: 'purple' }
                ]}
            />

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search sessions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    />
                </div>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}><List size={20} /></button>
                    <button onClick={() => setViewMode('list')} className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-white shadow text-purple-600' : 'text-gray-500'}`}><Filter size={20} /></button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><span className="animate-spin text-4xl">⌛</span></div>
            ) : error ? (
                <div className="p-4 bg-red-50 text-red-500 rounded-xl">{error}</div>
            ) : (
                <>
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredMeditation.length > 0 ? (
                                filteredMeditation.map((item) => (
                                    <MeditationCard key={item.id} item={item} onEdit={() => handleOpen('edit', item)} onDelete={() => handleDelete(item.id)} />
                                ))
                            ) : (
                                <div className="col-span-full text-center py-20 text-gray-400">No meditation sessions found.</div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-4 font-semibold text-gray-600">Session</th>
                                        <th className="p-4 font-semibold text-gray-600">Type</th>
                                        <th className="p-4 font-semibold text-gray-600">Duration</th>
                                        <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredMeditation.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="p-4 font-medium text-gray-900">{item.title}</td>
                                            <td className="p-4 text-sm text-gray-500">{item.type}</td>
                                            <td className="p-4 text-sm text-gray-500">{item.duration}</td>
                                            <td className="p-4 text-right flex justify-end gap-2">
                                                <button onClick={() => handleOpen('edit', item)} className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg"><Edit2 size={16} /></button>
                                                <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            <FormModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingSession ? 'Edit Meditation' : 'Add New Meditation'}
                onSubmit={handleSubmit}
                size="lg"
            >
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Title" className="w-full p-2 border rounded" />
                        <input value={formData.instructor} onChange={e => setFormData({ ...formData, instructor: e.target.value })} placeholder="Instructor" className="w-full p-2 border rounded" />
                    </div>
                    <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Description" className="w-full p-2 border rounded h-24" />
                    <div className="grid grid-cols-3 gap-4">
                        <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full p-2 border rounded">
                            <option>Guided</option>
                            <option>Music</option>
                            <option>Series</option>
                        </select>
                        <select value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })} className="w-full p-2 border rounded">
                            <option>Beginner</option>
                            <option>Intermediate</option>
                            <option>Advanced</option>
                        </select>
                        <input value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} placeholder="Duration (e.g. 10m)" className="w-full p-2 border rounded" />
                    </div>
                    <FileUploader value={formData.coverImage} onChange={url => setFormData({ ...formData, coverImage: url })} label="Cover Image" />
                    <input value={formData.videoUrl} onChange={e => setFormData({ ...formData, videoUrl: e.target.value })} placeholder="Media URL (YouTube or File)" className="w-full p-2 border rounded" />
                </div>
            </FormModal>

            <TrendingModal isOpen={showTrendingModal} onClose={() => setShowTrendingModal(false)} title="Top Performing Meditations" data={trending.length > 0 ? trending : userMeditation} />
        </div>
    );
};

export default MeditationManagement;
