import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Plus, Edit, Trash2, BookOpen, Filter, MoreVertical, X, ChevronLeft, Save, Video, FileText, HelpCircle, CheckCircle, Share2, TrendingUp, DollarSign, Users } from 'lucide-react';
import RichTextEditor from '../../../components/RichTextEditor';
import FileUploader from '../../../components/FileUploader';
import api, { contentService, mediaService } from '../../../services/api';
import { useData } from '../../../context/useData';
import { DataContext } from '../../../context/DataContext';
import { useCurrency } from '../../../context/CurrencyContext';
import AnalyticsGrid from '../../../components/admin/analytics/AnalyticsGrid';
import TrendingChart from '../../../components/admin/analytics/TrendingChart';
import TrendingModal from '../../../components/admin/analytics/TrendingModal';
import { getImageUrl } from '../../../utils/imageHelper';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';



const CourseManagement = () => {
  const { refreshCourses: refreshGlobalCourses, currentUser } = useData();
  const { getModuleAnalytics, getTrendingContent } = useContext(DataContext);
  const { formatPrice } = useCurrency();

  // Helper for safe array handling (JSON or Array)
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

  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [trending, setTrending] = useState([]);
  const [showTrendingModal, setShowTrendingModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Refs for input elements to avoid document.getElementById
  const relatedCourseSelectRef = React.useRef(null);
  const materialTitleRef = React.useRef(null);
  const materialTypeRef = React.useRef(null);
  const materialUrlRef = React.useRef(null);

  // Derived view state from URL
  const view = location.pathname.includes('/create') ? 'create' :
    location.pathname.includes('/edit/') ? 'edit' : 'list';

  const [activeTab, setActiveTab] = useState('course');
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    category: '',
    subCategory: '',
    language: 'English',
    price: 0,
    mrp: 0,
    salePrice: 0,
    featured: false,
    status: 'draft',
    description: '',
    level: 'Beginner',
    duration: '',
    image: '',
    youtubeUrl: '',
    includes: [],
    whatLearns: [],
    chapters: [],
    syllabus: [],
    relatedCourses: [],
    faqs: [],
    reviews: [],
    studyMaterial: [],
    id: null
  });

  const [newInclude, setNewInclude] = useState('');
  const [newLearn, setNewLearn] = useState('');
  const [newChapter, setNewChapter] = useState('');
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [newReview, setNewReview] = useState({ user: '', rating: '5', comment: '' });
  const [newClass, setNewClass] = useState({ title: '', type: 'Video', duration: '', url: '' });
  const [showClassForm, setShowClassForm] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterConfig, setFilterConfig] = useState({ category: '', status: '', date: '' });

  // Bulk Select State
  const [selectedIds, setSelectedIds] = useState([]);
  const allSelected = filteredCourses.length > 0 && selectedIds.length === filteredCourses.length;
  const toggleSelectAll = () => setSelectedIds(allSelected ? [] : filteredCourses.map(c => c.id));
  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const result = await Swal.fire({
      title: `Delete ${selectedIds.length} Course(s)?`,
      text: 'This cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete all!'
    });
    if (!result.isConfirmed) return;
    try {
      await Promise.all(selectedIds.map(id => contentService.deleteCourse(id)));
      toast.success(`${selectedIds.length} course(s) deleted`);
      setSelectedIds([]);
      fetchCourses();
    } catch (err) {
      toast.error('Failed to delete some courses');
    }
  };

  // Fetch Courses and Categories
  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const [coursesRes, categoriesRes] = await Promise.all([
        contentService.getCourses({ limit: 100 }),
        contentService.getCourseCategories()
      ]);

      if (coursesRes.data.success) {
        setCourses(coursesRes.data.data);
        setFilteredCourses(coursesRes.data.data);
      }

      // Fix: Handle both direct array and success/data object structure
      if (Array.isArray(categoriesRes.data)) {
        setCategories(categoriesRes.data);
      } else if (categoriesRes.data && categoriesRes.data.success) {
        setCategories(categoriesRes.data.data);
      } else if (categoriesRes.data && Array.isArray(categoriesRes.data.data)) {
        // Fallback for some potential response structures
        setCategories(categoriesRes.data.data);
      }
    } catch (error) {
      console.error("Error fetching courses data:", error);
    } finally {
      setLoading(false);
    }

    // Fetch Analytics
    try {
      const analyticsData = await getModuleAnalytics('course');
      if (analyticsData) setAnalytics(analyticsData);

      const trendingData = await getTrendingContent('course', 10);
      if (trendingData) setTrending(trendingData);
    } catch (err) {
      console.error("Error fetching course analytics:", err);
    }
  }, [getModuleAnalytics, getTrendingContent, currentUser]); // Added currentUser if needed for permissions

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Handle Delete
  const handleDeleteCourse = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await contentService.deleteCourse(id);
        toast.success("Course deleted successfully");
        fetchCourses(); // Refresh list
      } catch (error) {
        console.error("Error deleting course:", error);
        toast.error("Failed to delete course");
      }
    }
  };

  const handleAddItem = (field, item) => {
    setFormData(prev => {
      const currentArr = parseArrayField(prev[field]);
      return { ...prev, [field]: [...currentArr, item] };
    });
  };

  const handleRemoveItem = (field, index) => {
    setFormData(prev => {
      const currentArr = parseArrayField(prev[field]);
      const newArray = [...currentArr];
      newArray.splice(index, 1);
      return { ...prev, [field]: newArray };
    });
  };

  // Handle routing-based form initialization
  useEffect(() => {
    if (view === 'edit' && id) {
      const course = courses.find(c => String(c.id) === String(id));
      if (course) {
        setFormData(course);
        setEditingCourse(course);
      } else if (courses.length > 0) {
        // Direct access to edit URL, need to fetch the specific course
        contentService.getCourseById(id).then(res => {
          if (res.data && res.data.success) {
            setFormData(res.data.data);
            setEditingCourse(res.data.data);
          }
        });
      }
    } else if (view === 'create') {
      setFormData({
        title: '',
        instructor: currentUser?.name || currentUser?.email || 'Admin',
        category: '',
        subCategory: '',
        language: 'English',
        price: 0,
        mrp: 0,
        salePrice: 0,
        featured: false,
        status: 'draft',
        description: '',
        level: 'Beginner',
        duration: '',
        image: '',
        youtubeUrl: '',
        includes: [],
        whatLearns: [],
        chapters: [],
        syllabus: [],
        relatedCourses: [],
        faqs: [],
        reviews: [],
        studyMaterial: [],
        id: null
      });
      setEditingCourse(null);
    }
  }, [view, id, courses, currentUser]);

  const initForm = (course = null) => {
    if (course) {
      navigate(`/admin/education/courses/edit/${course.id}`);
    } else {
      navigate('/admin/education/courses/create');
    }
    setActiveTab('course');
  };

  const getAcceptType = (type) => {
    if (type === 'Video') return 'video/*';
    if (type === 'Audio') return 'audio/*';
    return '.pdf,.doc,.docx';
  };

  const handleSave = async () => {
    // Client-side validation: title min length 5 as per Course model
    if (!formData.title || formData.title.trim().length < 5) {
      toast.error('Course title must be at least 5 characters.');
      return;
    }

    try {
      // Map frontend formData fields → backend Course model fields
      const payload = {
        ...formData,
        // Map image → previewImage (backend model field)
        previewImage: formData.image || formData.previewImage || null,
        // Map price fields: frontend uses mrp/salePrice, backend uses price/discountPrice
        price: parseFloat(formData.mrp || formData.price || 0),
        discountPrice: parseFloat(formData.salePrice || formData.discountPrice || 0),
        // Map instructor → instructorId (backend expects integer FK)
        instructorId: formData.instructorId || (currentUser?.id || null),
        // Ensure level is lowercase to match ENUM
        level: (formData.level || 'beginner').toLowerCase().replace(/\s+/g, '_'),
        // Ensure status is lowercase
        status: (formData.status || 'draft').toLowerCase(),
        // JSON fields — ensure they are arrays, not strings
        includes: Array.isArray(formData.includes) ? formData.includes : [],
        whatLearn: Array.isArray(formData.whatLearns) ? formData.whatLearns : [],
        faqs: Array.isArray(formData.faqs) ? formData.faqs : [],
        tags: Array.isArray(formData.tags) ? formData.tags : [],
      };

      // Remove frontend-only fields that would cause Sequelize errors
      delete payload.instructor;
      delete payload.image;
      delete payload.mrp;
      delete payload.salePrice;
      delete payload.whatLearns;

      let savedCourse;
      if (editingCourse) {
        const res = await contentService.updateCourse(editingCourse.id, payload);
        savedCourse = res.data?.data;
        toast.success('Course updated successfully!');
      } else {
        const res = await contentService.createCourse(payload);
        savedCourse = res.data?.data;
        toast.success('Course created successfully!');
      }

      // Optimistic UI update: update local state immediately
      if (savedCourse) {
        setCourses(prev => {
          if (editingCourse) {
            return prev.map(c => c.id === savedCourse.id ? savedCourse : c);
          }
          return [savedCourse, ...prev];
        });
        setFilteredCourses(prev => {
          if (editingCourse) {
            return prev.map(c => c.id === savedCourse.id ? savedCourse : c);
          }
          return [savedCourse, ...prev];
        });
      }

      // Also refresh from server in background for full consistency
      fetchCourses();
      refreshGlobalCourses();
      navigate('/admin/education/courses');
    } catch (error) {
      console.error("Error saving course:", error);
      const errMsg = error?.response?.data?.message || error.message || 'Unknown error';
      toast.error(`Failed to save course: ${errMsg}`);
    }
  };

  // Render List View
  if (view === 'list') {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900">Course Management</h2>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-400 rounded-lg px-3 py-1.5">
                <span className="text-sm font-semibold text-amber-800">{selectedIds.length} selected</span>
                <button onClick={handleBulkDelete} className="text-xs px-2.5 py-1 bg-red-500 text-white rounded flex items-center gap-1 hover:bg-red-600">
                  <Trash2 size={12} /> Delete All
                </button>
                <button onClick={() => setSelectedIds([])} className="text-xs px-2 py-1 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowFilterModal(true)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white flex items-center gap-2 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Filter size={18} />
              Filter
            </button>
            <button
              onClick={() => initForm()}
              className="px-4 py-2 bg-[#0c2d50] text-white rounded-lg flex items-center gap-2 hover:bg-[#0a2340] transition-colors shadow-lg"
            >
              <Plus size={18} />
              Add Course
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-lg font-medium text-gray-500 animate-pulse">Loading Courses...</div>
          </div>
        ) : (
          <div className="space-y-8">
            <AnalyticsGrid
              metrics={[
                { title: 'Total Courses', value: analytics?.totalItems || courses.length, icon: BookOpen, color: 'indigo' },
                { title: 'Total Enrollments', value: analytics?.totalEnrollments?.toLocaleString() || '0', icon: Users, color: 'blue', trend: 'up', trendValue: 0 },
                { title: 'Total Revenue', value: analytics?.totalRevenue ? formatPrice(analytics.totalRevenue) : formatPrice(0), icon: DollarSign, color: 'green', trend: 'up', trendValue: 0 },
                { title: 'Total Shares', value: analytics?.overview?.totalShares?.toLocaleString() || '0', icon: Share2, color: 'purple' }
              ]}
            />

            {/* Performance Insights & Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    Enrolment Trends
                  </h3>
                  <button
                    onClick={() => setShowTrendingModal(true)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    View Top Items
                  </button>
                </div>
                <div className="h-[250px] w-full">
                  <TrendingChart data={trending.length > 0 ? trending : courses.slice(0, 8)} dataKey="students" />
                </div>
              </div>

              <div className="bg-[#0c2d50] rounded-2xl p-6 text-white flex flex-col justify-between shadow-xl">
                <div>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Performance Insight
                  </h3>
                  <p className="text-blue-100 text-sm leading-relaxed mb-6">
                    Your "Ayurveda" courses are seeing a 35% higher completion rate compared to others. Consider bundle offers for "Spirituality" content.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-xs border-b border-white/10 pb-2">
                    <span className="text-white/60 uppercase tracking-wider font-semibold">Best Seller</span>
                    <span className="font-bold">Yoga Basics</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-white/60 uppercase tracking-wider font-semibold">Avg. Rating</span>
                    <span className="font-bold">4.8 / 5.0</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredCourses.map(course => (
                <div key={course.id} className="bg-white rounded-2xl shadow-sm border overflow-hidden group hover:shadow-xl transition-all duration-300 flex flex-col" style={{ borderColor: selectedIds.includes(course.id) ? '#3B82F6' : '#F3F4F6', borderWidth: selectedIds.includes(course.id) ? '2px' : '1px' }}>
                  <div className="relative h-48 sm:h-56">
                    <img
                      src={getImageUrl(course.image)}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-3 left-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(course.id)}
                        onChange={() => toggleSelect(course.id)}
                        onClick={e => e.stopPropagation()}
                        className="w-4 h-4 cursor-pointer accent-blue-600"
                      />
                    </div>
                    <div className="absolute top-4 right-4 flex gap-2">
                      <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-medium">
                        {course.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#0c2d50] transition-colors line-clamp-2 leading-snug">
                        {course.title || 'Untitled Course'}
                      </h3>
                      <button className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors">
                        <MoreVertical size={20} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mb-6 flex items-center gap-1.5">
                      <Users size={14} />
                      {typeof course.instructor === 'object' ? (course.instructor?.name || course.instructor?.email || 'Unknown') : course.instructor}
                    </p>
                    <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-600">Status</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" checked={course.status !== 'draft'} readOnly />
                          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => initForm(course)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors shadow-sm border border-blue-100"
                          title="Edit Course"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors shadow-sm border border-red-100"
                          title="Delete Course"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <TrendingModal
              isOpen={showTrendingModal}
              onClose={() => setShowTrendingModal(false)}
              title="Top Performing Courses"
              data={trending.length > 0 ? trending : courses}
              metricKey="students"
              metricLabel="Enrolled"
            />
          </div>
        )}

        {/* Filter Modal */}
        {showFilterModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Filter className="h-5 w-5 text-blue-500" />
                  Filter Courses
                </h3>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select
                    value={filterConfig.category}
                    onChange={e => setFilterConfig({ ...filterConfig, category: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                  <select
                    value={filterConfig.status}
                    onChange={e => setFilterConfig({ ...filterConfig, status: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setFilterConfig({ category: '', status: '', date: '' });
                      setFilteredCourses(courses);
                      setShowFilterModal(false);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-all"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => {
                      let result = [...courses];
                      if (filterConfig.category) result = result.filter(c => c.category === filterConfig.category);
                      if (filterConfig.status) result = result.filter(c => c.status === filterConfig.status);
                      if (filterConfig.date) {
                        result = result.filter(c => {
                          if (!c.createdAt) return false;
                          try {
                            return new Date(c.createdAt).toISOString().split('T')[0] === filterConfig.date;
                          } catch { return false; }
                        });
                      }
                      setFilteredCourses(result);
                      setShowFilterModal(false);
                    }}
                    className="flex-1 px-4 py-2 bg-[#0c2d50] text-white rounded-xl font-medium hover:shadow-lg transition-all"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render Edit/Create View
  const tabs = [
    { id: 'course', label: 'Course', icon: BookOpen },
    { id: 'course-include', label: 'CourseInclude', icon: CheckCircle },
    { id: 'what-learns', label: 'WhatLearns', icon: HelpCircle },
    { id: 'course-chapter', label: 'CourseChapter', icon: FileText },
    { id: 'course-class', label: 'CourseClass', icon: Video },
    { id: 'related-course', label: 'RelatedCourse', icon: BookOpen },
    { id: 'question', label: 'Question', icon: HelpCircle },
    { id: 'review-rating', label: 'ReviewRating', icon: CheckCircle },
    { id: 'study-material', label: 'Study Material', icon: FileText },
  ];

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'start' }}>
      {/* Sidebar Navigation */}
      <div className="card" style={{ width: '250px', padding: '12px 0', position: 'sticky', top: '20px' }}>
        <div style={{ padding: '0 16px 12px', borderBottom: '1px solid #E5E7EB', marginBottom: '8px' }}>
          <button onClick={() => navigate('/admin/education/courses')} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontSize: '0.9rem' }}>
            <ChevronLeft size={16} /> Back to Courses
          </button>
        </div>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 20px',
              background: activeTab === tab.id ? 'var(--color-primary)' : 'none',
              color: activeTab === tab.id ? 'white' : '#4B5563',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: '0.95rem'
            }}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="card" style={{ flex: 1, padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #E5E7EB' }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>{tabs.find(t => t.id === activeTab)?.label}</h2>
          <button onClick={handleSave} disabled={uploading} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 20px', backgroundColor: uploading ? '#9CA3AF' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: uploading ? 'not-allowed' : 'pointer', opacity: uploading ? 0.7 : 1 }}>
            <Save size={16} /> {uploading ? 'Uploading...' : 'Save'}
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'course' && (
          <div style={{ display: 'grid', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Category *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Language *</label>
                <select
                  value={formData.language}
                  onChange={e => setFormData({ ...formData, language: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Sanskrit</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Course Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                placeholder="Enter Course Title"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Instructor Name</label>
              <input
                type="text"
                value={formData.instructor}
                onChange={e => setFormData({ ...formData, instructor: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                placeholder="Enter Instructor Name"
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Description</label>
              <RichTextEditor
                value={formData.description}
                onChange={content => setFormData({ ...formData, description: content })}
                placeholder="Enter course description..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>MRP (₹)</label>
                <input
                  type="number"
                  value={formData.mrp}
                  onChange={e => setFormData({ ...formData, mrp: parseFloat(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Sale Price (₹)</label>
                <input
                  type="number"
                  value={formData.salePrice}
                  onChange={e => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Level</label>
                <select
                  value={formData.level}
                  onChange={e => setFormData({ ...formData, level: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Duration</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={e => setFormData({ ...formData, duration: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                  placeholder="e.g. 10 hours"
                />
              </div>
            </div>

            <div>
              <FileUploader
                value={formData.image}
                onChange={url => setFormData({ ...formData, image: url })}
                accept="image/*"
                label="Course Image"
              />
              <p style={{ fontSize: '0.85rem', color: '#6B7280', marginTop: '4px' }}>
                Recommended: 1280x720 (16:9 ratio). High-quality images attract more learners.
              </p>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>YouTube URL (Optional)</label>
              <input
                type="url"
                value={formData.youtubeUrl || ''}
                onChange={e => setFormData({ ...formData, youtubeUrl: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                placeholder="https://www.youtube.com/watch?v=..."
              />
              <p style={{ fontSize: '0.85rem', color: '#6B7280', marginTop: '4px' }}>
                If provided, YouTube video will be shown on course detail page instead of thumbnail image
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                id="featured"
                checked={formData.featured || false}
                onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="featured" style={{ cursor: 'pointer', fontWeight: 500 }}>Mark as Featured Course</label>
            </div>
          </div>
        )
        }

        {
          activeTab === 'course-class' && (
            <div>
              {!showClassForm ? (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                  <button onClick={() => setShowClassForm(true)} style={{ padding: '8px 16px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    + Add Course Class
                  </button>
                </div>
              ) : (
                <div style={{ padding: '20px', border: '1px solid #E5E7EB', borderRadius: '8px', marginBottom: '20px', background: '#F9FAFB' }}>
                  <h4 style={{ marginTop: 0, marginBottom: '16px' }}>Add New Class</h4>
                  <div style={{ display: 'grid', gap: '16px' }}>
                    <input type="text" placeholder="Class Title" value={newClass.title} onChange={e => setNewClass({ ...newClass, title: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }} />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <select value={newClass.type} onChange={e => setNewClass({ ...newClass, type: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}>
                        <option>Video</option>
                        <option>Audio</option>
                        <option>Document</option>
                      </select>
                      <input type="text" placeholder="Duration (e.g. 10:00)" value={newClass.duration} onChange={e => setNewClass({ ...newClass, duration: e.target.value })} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }} />
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Resource File (Video/Audio/Doc)</label>
                      <FileUploader
                        value={newClass.url}
                        onChange={(url) => setNewClass({ ...newClass, url })}
                        accept={getAcceptType(newClass.type)}
                        label={`Upload ${newClass.type}`}
                      />
                      <div style={{ textAlign: 'center', margin: '8px 0', color: '#6B7280', fontSize: '0.9rem' }}>- OR -</div>
                      <input
                        type="text"
                        placeholder="Paste External URL"
                        value={newClass.url}
                        onChange={e => setNewClass({ ...newClass, url: e.target.value })}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                      <button onClick={() => setShowClassForm(false)} style={{ padding: '8px 16px', border: '1px solid #D1D5DB', borderRadius: '6px', background: 'white', cursor: 'pointer' }}>Cancel</button>
                      <button onClick={() => {
                        if (newClass.title) {
                          handleAddItem('syllabus', newClass);
                          setNewClass({ title: '', type: 'Video', duration: '', url: '' });
                          setShowClassForm(false);
                        }
                      }} style={{ padding: '8px 16px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add Class</button>
                    </div>
                  </div>
                </div>
              )}

              {/* List of classes/lessons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {parseArrayField(formData.syllabus).length > 0 ? (
                  parseArrayField(formData.syllabus).map((cls, i) => (
                    <div key={cls.id || `cls-${i}`} style={{ padding: '16px', border: '1px solid #E5E7EB', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{cls.title}</div>
                        <div style={{ fontSize: '0.9rem', color: '#6B7280' }}>{cls.type} • {cls.duration}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={{ padding: '6px', border: '1px solid #E5E7EB', borderRadius: '4px', cursor: 'pointer' }}><Edit size={16} /></button>
                        <button onClick={() => handleRemoveItem('syllabus', i)} style={{ padding: '6px', border: '1px solid #FCA5A5', background: '#FEF2F2', color: '#B91C1C', borderRadius: '4px', cursor: 'pointer' }}><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', border: '2px dashed #E5E7EB', borderRadius: '8px' }}>
                    No classes added yet. Click "Add Course Class" to start.
                  </div>
                )}
              </div>
            </div>
          )
        }

        {/* Course Includes Tab */}
        {
          activeTab === 'course-include' && (
            <div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <input
                  type="text"
                  placeholder="e.g. Full lifetime access"
                  value={newInclude}
                  onChange={(e) => setNewInclude(e.target.value)}
                  style={{ flex: 1, padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && newInclude) { handleAddItem('includes', newInclude); setNewInclude(''); } }}
                />
                <button onClick={() => {
                  if (newInclude) { handleAddItem('includes', newInclude); setNewInclude(''); }
                }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {parseArrayField(formData.includes).map((item, i) => (
                  <div key={`include-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#F9FAFB', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle size={16} color="var(--color-primary)" />
                      <span>{item}</span>
                    </div>
                    <button onClick={() => handleRemoveItem('includes', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                ))}
                {parseArrayField(formData.includes).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No includes added yet.</div>}
              </div>
            </div>
          )
        }

        {/* What Learns Tab */}
        {
          activeTab === 'what-learns' && (
            <div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <input
                  type="text"
                  placeholder="e.g. Build a full-stack app"
                  value={newLearn}
                  onChange={(e) => setNewLearn(e.target.value)}
                  style={{ flex: 1, padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && newLearn) { handleAddItem('whatLearns', newLearn); setNewLearn(''); } }}
                />
                <button onClick={() => {
                  if (newLearn) { handleAddItem('whatLearns', newLearn); setNewLearn(''); }
                }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {parseArrayField(formData.whatLearns).map((item, i) => (
                  <div key={`learn-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#F9FAFB', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <HelpCircle size={16} color="var(--color-primary)" />
                      <span>{item}</span>
                    </div>
                    <button onClick={() => handleRemoveItem('whatLearns', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                ))}
                {parseArrayField(formData.whatLearns).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No learning points added yet.</div>}
              </div>
            </div>
          )
        }

        {/* Course Chapter Tab */}
        {
          activeTab === 'course-chapter' && (
            <div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <input
                  type="text"
                  placeholder="Chapter Title"
                  value={newChapter}
                  onChange={(e) => setNewChapter(e.target.value)}
                  style={{ flex: 1, padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && newChapter) { handleAddItem('chapters', { title: newChapter }); setNewChapter(''); } }}
                />
                <button onClick={() => {
                  if (newChapter) { handleAddItem('chapters', { title: newChapter }); setNewChapter(''); }
                }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add Chapter</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {parseArrayField(formData.chapters).map((item, i) => (
                  <div key={item.id || `chapter-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'white', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                    <div style={{ fontWeight: 500 }}>Chapter {i + 1}: {item.title}</div>
                    <button onClick={() => handleRemoveItem('chapters', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                ))}
                {parseArrayField(formData.chapters).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No chapters added yet.</div>}
              </div>
            </div>
          )
        }

        {/* Related Course Tab */}
        {
          activeTab === 'related-course' && (
            <div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <select
                  ref={relatedCourseSelectRef}
                  style={{ flex: 1, padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                >
                  <option value="">Select a course to relate</option>
                  {filteredCourses.filter(c => c.id !== formData.id && !parseArrayField(formData.relatedCourses).some(rc => rc.id === c.id)).map(c => (
                    <option key={c.id} value={JSON.stringify({ id: c.id, title: c.title })}>{c.title}</option>
                  ))}
                </select>
                <button onClick={() => {
                  const select = relatedCourseSelectRef.current;
                  if (select && select.value) {
                    handleAddItem('relatedCourses', JSON.parse(select.value));
                    select.value = '';
                  }
                }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {parseArrayField(formData.relatedCourses).map((item, i) => (
                  <div key={item.id || `related-${i}`} style={{ padding: '12px', border: '1px solid #E5E7EB', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F9FAFB' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.title}</span>
                    <button onClick={() => handleRemoveItem('relatedCourses', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><X size={16} /></button>
                  </div>
                ))}
              </div>
              {parseArrayField(formData.relatedCourses).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No related courses selected.</div>}
            </div>
          )
        }

        {/* Question Tab */}
        {
          activeTab === 'question' && (
            <div>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px', padding: '16px', background: '#F9FAFB', borderRadius: '8px' }}>
                <input
                  type="text"
                  placeholder="Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                />
                <textarea
                  placeholder="Answer"
                  rows={3}
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px', fontFamily: 'inherit' }}
                ></textarea>
                <button onClick={() => {
                  if (newFaq.question && newFaq.answer) {
                    handleAddItem('faqs', newFaq);
                    setNewFaq({ question: '', answer: '' });
                  }
                }} style={{ justifySelf: 'start', padding: '8px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add FAQ</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {parseArrayField(formData.faqs).map((item, i) => (
                  <div key={item.id || `faq-${i}`} style={{ padding: '16px', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#111827' }}>Q: {item.question}</div>
                      <button onClick={() => handleRemoveItem('faqs', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                    <div style={{ color: '#4B5563' }}>A: {item.answer}</div>
                  </div>
                ))}
                {parseArrayField(formData.faqs).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No FAQs added yet.</div>}
              </div>
            </div>
          )
        }

        {/* Review Rating Tab */}
        {
          activeTab === 'review-rating' && (
            <div>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px', padding: '16px', background: '#F9FAFB', borderRadius: '8px' }}>
                <div style={{ textAlign: 'center', color: '#6B7280', fontStyle: 'italic', marginBottom: '10px' }}>
                  Note: Usually reviews are submitted by users. You can manually add testimonials here.
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="User Name"
                    value={newReview.user}
                    onChange={(e) => setNewReview({ ...newReview, user: e.target.value })}
                    style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  />
                  <select
                    value={newReview.rating}
                    onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
                    style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <textarea
                  placeholder="Review Comment"
                  rows={3}
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px', fontFamily: 'inherit' }}
                ></textarea>
                <button onClick={() => {
                  if (newReview.user && newReview.comment) {
                    handleAddItem('reviews', { ...newReview, date: new Date().toISOString().split('T')[0] });
                    setNewReview({ user: '', rating: '5', comment: '' });
                  }
                }} style={{ justifySelf: 'start', padding: '8px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Add Review</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {parseArrayField(formData.reviews).map((item, i) => (
                  <div key={item.id || `review-${i}`} style={{ padding: '16px', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ fontWeight: 600 }}>{item.user}</div>
                        <div style={{ display: 'flex', alignItems: 'center', color: '#F59E0B', fontSize: '0.9rem' }}>
                          {item.rating} ★
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#9CA3AF' }}>{item.date}</div>
                      </div>
                      <button onClick={() => handleRemoveItem('reviews', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                    <div style={{ color: '#4B5563' }}>{item.comment}</div>
                  </div>
                ))}
                {parseArrayField(formData.reviews).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No reviews added yet.</div>}
              </div>
            </div>
          )
        }

        {/* Study Material Tab */}
        {
          activeTab === 'study-material' && (
            <div>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '20px', padding: '16px', background: '#F9FAFB', borderRadius: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="Title (e.g. Course Syllabus)"
                    ref={materialTitleRef}
                    style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  />
                  <select ref={materialTypeRef} style={{ padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}>
                    <option value="pdf">PDF</option>
                    <option value="link">External Link</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="URL / Link"
                    ref={materialUrlRef}
                    style={{ flex: 1, padding: '10px', border: '1px solid #D1D5DB', borderRadius: '6px' }}
                  />
                  <div className="w-full">
                    <FileUploader
                      value={materialUrlRef.current?.value}
                      onChange={(url) => {
                        if (materialUrlRef.current) materialUrlRef.current.value = url;
                        // Trigger a re-render if needed or just handle it in the Add Material click
                      }}
                      accept={materialTypeRef.current?.value === 'pdf' ? '.pdf' : '*/*'}
                      label="Resource File / Document"
                    />
                  </div>
                </div>
                <button disabled={uploading} onClick={() => {
                  const titleInput = materialTitleRef.current;
                  const typeInput = materialTypeRef.current;
                  const urlInput = materialUrlRef.current;
                  if (titleInput && urlInput && titleInput.value && urlInput.value) {
                    handleAddItem('studyMaterial', {
                      title: titleInput.value,
                      type: typeInput ? typeInput.value : 'pdf',
                      url: urlInput.value
                    });
                    titleInput.value = '';
                    urlInput.value = '';
                    if (typeInput) typeInput.value = 'pdf';
                  }
                }} style={{ justifySelf: 'start', padding: '8px 20px', backgroundColor: uploading ? '#9CA3AF' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: uploading ? 'not-allowed' : 'pointer' }}>Add Material</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {parseArrayField(formData.studyMaterial).map((item, i) => (
                  <div key={item.id || `material-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'white', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <FileText size={20} color="var(--color-primary)" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.title}</div>
                        <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>
                          <span style={{ textTransform: 'uppercase', fontSize: '0.7rem', padding: '2px 6px', background: '#E5E7EB', borderRadius: '4px', marginRight: '8px' }}>{item.type}</span>
                          <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: '#3B82F6', textDecoration: 'none' }}>View</a>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveItem('studyMaterial', i)} style={{ color: '#EF4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                ))}
                {parseArrayField(formData.studyMaterial).length === 0 && <div style={{ color: '#9CA3AF', textAlign: 'center', padding: '20px' }}>No study material added yet.</div>}
              </div>
            </div>
          )
        }
      </div >
    </div >
  );
};

export default CourseManagement;
