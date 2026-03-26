import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ChevronLeft, Save, HelpCircle,
    Image as ImageIcon, FileText, Plus, Trash2, X,
    Award, CheckCircle, Info, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../../context/useData';
import { useCurrency } from '../../../context/CurrencyContext';
import { getImageUrl } from '../../../utils/imageHelper';
import FileUploader from '../../../components/FileUploader';
import RichTextEditor from '../../../components/RichTextEditor';
import FormModal from '../../../components/FormModal';
import api from '../../../services/api';

const CreateExam = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addExam, updateExam, examCategories, addQuestion } = useData();
    const { currencySymbol } = useCurrency();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [imagePreviews, setImagePreviews] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [showQuestionModal, setShowQuestionModal] = useState(false);
    const [questionFormData, setQuestionFormData] = useState({
        text: '', type: 'multiple_choice', options: ['', '', '', ''], correctAnswer: '',
        tags: '', difficulty: 'Medium', attachment: '', marks: 1
    });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Ayurveda',
        duration: 60,
        difficulty: 'Medium',
        passingMarks: 70,
        questions: [],
        price: 0,
        salePrice: 0,
        mrp: 0,
        startDate: '',
        endDate: '',
        resultDate: '',
        image: '',
        featured: false,
        prizes: [],
        winners: [],
        studyMaterial: [],
        instructions: [],
        topics: [],
        requirements: []
    });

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

    useEffect(() => {
        const fetchExamDetails = async () => {
            if (!id) return;
            setFetching(true);
            try {
                const response = await api.get(`/exams/${id}`);
                if (response.data && response.data.success) {
                    const exam = response.data.data;

                    const formatDate = (dateStr) => {
                        if (!dateStr) return '';
                        try {
                            return new Date(dateStr).toISOString().slice(0, 16);
                        } catch { return ''; }
                    };

                    setFormData({
                        ...exam,
                        questions: parseArrayField(exam.questions),
                        prizes: parseArrayField(exam.prizes),
                        winners: parseArrayField(exam.winners),
                        studyMaterial: parseArrayField(exam.studyMaterial),
                        instructions: parseArrayField(exam.instructions),
                        topics: parseArrayField(exam.topics),
                        requirements: parseArrayField(exam.requirements),
                        startDate: formatDate(exam.startDate),
                        endDate: formatDate(exam.endDate),
                        resultDate: formatDate(exam.resultDate)
                    });

                    if (exam.image) {
                        setImagePreviews([exam.image]);
                    }
                }
            } catch (error) {
                console.error('Error fetching exam:', error);
                toast.error('Failed to load exam details');
            } finally {
                setFetching(false);
            }
        };

        const fetchQuestions = async () => {
            try {
                const response = await api.get('/questions');
                if (response.data && response.data.success) {
                    setQuestions(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching questions:', error);
            }
        };

        fetchExamDetails();
        fetchQuestions();
    }, [id]);



    const removeImage = () => {
        setImagePreviews([]);
        setFormData(prev => ({ ...prev, image: '' }));
    };

    const handleArrayFieldChange = (field, index, subField, value) => {
        const updated = [...formData[field]];
        if (updated[index]) {
            updated[index] = { ...updated[index], [subField]: value };
            setFormData({ ...formData, [field]: updated });
        }
    };

    const addArrayItem = (field, defaultObj) => {
        setFormData(prev => ({
            ...prev,
            [field]: [...prev[field], { ...defaultObj, id: `temp-${Date.now()}` }]
        }));
    };

    const removeArrayItem = (field, index) => {
        const updated = [...formData[field]];
        updated.splice(index, 1);
        setFormData({ ...formData, [field]: updated });
    };

    const toggleQuestionSelection = (questionId) => {
        const currentQuestions = [...formData.questions];
        if (currentQuestions.includes(questionId)) {
            setFormData({ ...formData, questions: currentQuestions.filter(qid => qid !== questionId) });
        } else {
            setFormData({ ...formData, questions: [...currentQuestions, questionId] });
        }
    };

    const handleQuestionSubmit = async (e) => {
        e?.preventDefault?.();
        const dataToSubmit = {
            ...questionFormData,
            tags: typeof questionFormData.tags === 'string' ? questionFormData.tags.split(',').map(t => t.trim()) : questionFormData.tags,
            category: formData.category || 'General'
        };

        try {
            const res = await addQuestion(dataToSubmit);
            if (res?.success && res?.data) {
                const newQuestionId = res.data.id;
                // Update local questions list
                setQuestions(prev => [res.data, ...prev]);
                // Automatically select the newly created question
                setFormData(prev => ({
                    ...prev,
                    questions: [...prev.questions, newQuestionId]
                }));
                setShowQuestionModal(false);
                setQuestionFormData({
                    text: '', type: 'multiple_choice', options: ['', '', '', ''], correctAnswer: '',
                    tags: '', difficulty: 'Medium', attachment: '', marks: 1
                });
                toast.success("Question created and added to exam");
            }
        } catch (error) {
            console.error('Question submit error:', error);
            toast.error('Failed to save question');
        }
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...questionFormData.options];
        newOptions[index] = value;
        setQuestionFormData({ ...questionFormData, options: newOptions });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.duration) {
            toast.error("Title and Duration are required");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
                mrp: formData.mrp ? parseFloat(formData.mrp) : 0,
                duration: parseInt(formData.duration) || 0,
                passingMarks: parseInt(formData.passingMarks) || 0,
                difficulty: formData.difficulty || 'Medium',
                startDate: formData.startDate || null,
                endDate: formData.endDate || null,
                resultDate: formData.resultDate || null
            };

            if (id) {
                await updateExam(id, payload);
                toast.success('Exam updated successfully');
            } else {
                await addExam(payload);
                toast.success('Exam created successfully');
            }
            navigate('/admin/education/exams');
        } catch (error) {
            console.error('Error saving exam:', error);
            toast.error(error.response?.data?.message || 'Failed to save exam');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'basic', label: 'Basic Info', icon: Info },
        { id: 'questions', label: 'Questions', icon: HelpCircle },
        { id: 'pricing', label: 'Pricing & Schedule', icon: Clock },
        { id: 'media', label: 'Media & Materials', icon: ImageIcon },
        { id: 'prizes', label: 'Prizes & Winners', icon: Award }
    ];

    if (fetching) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading exam details...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/education/exams')}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-all"
                    >
                        <ChevronLeft size={24} className="text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {id ? 'Edit Exam' : 'Create New Exam'}
                        </h1>
                        <p className="text-xs text-gray-500">Configure your examination details and questions</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/admin/education/exams')}
                        className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-all font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2 bg-[#0c2d50] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-bold"
                    >
                        <Save size={18} />
                        {loading ? 'Saving...' : 'Save Exam'}
                    </button>
                </div>
            </div>

            <div className="flex gap-8">
                {/* Sidebar Navigation */}
                <div className="w-64 flex flex-col gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-left transition-all ${activeTab === tab.id
                                ? 'bg-[#0c2d50] text-white shadow-xl translate-x-1 font-bold'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                                }`}
                        >
                            <tab.icon size={20} />
                            <span className="text-sm tracking-wide">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Form Content */}
                <div className="flex-1 bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden min-h-[600px]">
                    <div className="p-10">
                        {activeTab === 'basic' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Exam Title *</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-gray-800 font-medium"
                                        placeholder="e.g. Advanced Ayurveda Certification"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Category</label>
                                        <select
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-gray-800 font-medium cursor-pointer"
                                        >
                                            <option value="">Select Category</option>
                                            {(examCategories || []).map(cat => (
                                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Difficulty Level</label>
                                        <select
                                            value={formData.difficulty}
                                            onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
                                            className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-gray-800 font-medium cursor-pointer"
                                        >
                                            <option value="Beginner">Beginner</option>
                                            <option value="Intermediate">Intermediate</option>
                                            <option value="Advanced">Advanced</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Duration (Min) *</label>
                                            <input
                                                type="number"
                                                value={formData.duration}
                                                onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-gray-800 font-medium"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Passing Marks (%)</label>
                                            <input
                                                type="number"
                                                value={formData.passingMarks}
                                                onChange={e => setFormData({ ...formData, passingMarks: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-gray-800 font-medium"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Description *</label>
                                    <RichTextEditor
                                        value={formData.description}
                                        onChange={val => setFormData({ ...formData, description: val })}
                                        placeholder="Enter detailed exam description..."
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'questions' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-bold text-gray-900">Select Questions Pool ({formData.questions.length} selected)</h3>
                                    <button
                                        onClick={() => setShowQuestionModal(true)}
                                        className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all flex items-center gap-2 font-bold text-xs"
                                    >
                                        <Plus size={16} /> CREATE QUESTION
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 gap-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
                                    {questions.map(q => (
                                        <div
                                            key={q.id}
                                            onClick={() => toggleQuestionSelection(q.id)}
                                            className={`p-5 rounded-[1.5rem] border-2 cursor-pointer transition-all flex items-center justify-between ${formData.questions.includes(q.id)
                                                ? 'bg-blue-50 border-blue-200 shadow-md'
                                                : 'bg-white border-gray-50 hover:border-gray-200 hover:bg-gray-50/50'
                                                }`}
                                        >
                                            <div className="flex gap-4 items-center flex-1">
                                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.questions.includes(q.id) ? 'bg-blue-600 border-blue-600' : 'border-gray-200 bg-white'
                                                    }`}>
                                                    {formData.questions.includes(q.id) && <CheckCircle size={14} className="text-white" />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-gray-800 line-clamp-1 text-sm">{q.text.replace(/<[^>]*>?/gm, '')}</p>
                                                    <div className="flex gap-3 mt-1.5">
                                                        <span className="text-[10px] font-bold text-blue-500 bg-blue-100/50 px-2 py-0.5 rounded uppercase">{q.type}</span>
                                                        <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded uppercase">{q.difficulty}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {questions.length === 0 && (
                                        <div className="py-20 text-center text-gray-400 font-medium">
                                            No questions found in the bank.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'pricing' && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 border-b pb-4 mb-6">Commercial Details</h3>
                                    <div className="grid grid-cols-3 gap-8">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">MRP ({currencySymbol})</label>
                                            <input
                                                type="number"
                                                value={formData.mrp}
                                                onChange={e => setFormData({ ...formData, mrp: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Selling Price ({currencySymbol}) *</label>
                                            <input
                                                type="number"
                                                value={formData.price}
                                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Discounted Price ({currencySymbol})</label>
                                            <input
                                                type="number"
                                                value={formData.salePrice}
                                                onChange={e => setFormData({ ...formData, salePrice: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 border-b pb-4 mb-6">Timeline & Schedule</h3>
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Registration Opens</label>
                                            <input
                                                type="datetime-local"
                                                value={formData.startDate}
                                                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Registration Closes</label>
                                            <input
                                                type="datetime-local"
                                                value={formData.endDate}
                                                onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                                className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-8">
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Result Declaration</label>
                                        <input
                                            type="datetime-local"
                                            value={formData.resultDate}
                                            onChange={e => setFormData({ ...formData, resultDate: e.target.value })}
                                            className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-5 bg-orange-50/50 border border-orange-100 rounded-2xl">
                                    <input
                                        type="checkbox"
                                        id="featured"
                                        checked={formData.featured}
                                        onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                                        className="w-6 h-6 accent-orange-500 rounded-lg cursor-pointer"
                                    />
                                    <label htmlFor="featured" className="text-sm font-bold text-orange-900 cursor-pointer">
                                        FEATURE ON HOMEPAGE SPOTLIGHT
                                    </label>
                                </div>
                            </div>
                        )}

                        {activeTab === 'media' && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <section>
                                    <h3 className="text-sm font-bold text-gray-900 border-b pb-4 mb-8">Exam Branding</h3>
                                    <div className="max-w-md">
                                        <FileUploader
                                            value={formData.image}
                                            onChange={url => {
                                                setFormData(prev => ({ ...prev, image: url }));
                                                setImagePreviews(url ? [url] : []);
                                            }}
                                            accept="image/*"
                                            label="Upload Exam Thumbnail"
                                        />
                                        {imagePreviews.length > 0 && (
                                            <div className="mt-4 relative group">
                                                <img
                                                    src={getImageUrl(imagePreviews[0])}
                                                    alt="Preview"
                                                    className="w-full h-48 object-cover rounded-2xl border-2 border-dashed border-gray-200"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData(prev => ({ ...prev, image: '' }));
                                                        setImagePreviews([]);
                                                    }}
                                                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                <section>
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-sm font-bold text-gray-900 tracking-tight">Study Materials & Curriculum</h3>
                                        <button
                                            onClick={() => addArrayItem('studyMaterial', { title: '', url: '', type: 'pdf' })}
                                            className="px-4 py-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-all font-bold text-xs"
                                        >
                                            + ADD RESOURCE
                                        </button>
                                    </div>
                                    <div className="space-y-4">
                                        {formData.studyMaterial.map((item, idx) => (
                                            <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-[2fr_120px_2.5fr_auto] gap-4 p-6 bg-gray-50/50 rounded-3xl border border-gray-100 items-center">
                                                <div>
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Resource Name</label>
                                                    <input
                                                        type="text"
                                                        value={item.title}
                                                        onChange={e => handleArrayFieldChange('studyMaterial', idx, 'title', e.target.value)}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                                                        placeholder="e.g. Intro PDF"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Category</label>
                                                    <select
                                                        value={item.type}
                                                        onChange={e => handleArrayFieldChange('studyMaterial', idx, 'type', e.target.value)}
                                                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                                                    >
                                                        <option value="pdf">PDF</option>
                                                        <option value="video">VIDEO</option>
                                                        <option value="link">URL</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Path / Link</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            value={item.url}
                                                            onChange={e => handleArrayFieldChange('studyMaterial', idx, 'url', e.target.value)}
                                                            className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm"
                                                            placeholder="https://gdrive.com/..."
                                                        />
                                                        <FileUploader
                                                            value={item.url}
                                                            onChange={url => handleArrayFieldChange('studyMaterial', idx, 'url', url)}
                                                            label="UPLOAD"
                                                            className="!rounded-xl !text-[10px] !font-black"
                                                        />
                                                    </div>
                                                </div>
                                                <button onClick={() => removeArrayItem('studyMaterial', idx)} className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all">
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'prizes' && (
                            <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
                                <section>
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Merit Rewards</h3>
                                        <button
                                            onClick={() => addArrayItem('prizes', { title: '', icon: '🏆', description: '' })}
                                            className="px-6 py-2 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all font-bold text-xs"
                                        >
                                            + ADD PRIZE
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {formData.prizes.map((prize, idx) => (
                                            <div key={prize.id || idx} className="p-8 bg-indigo-50/30 rounded-[2.5rem] border border-indigo-100 relative group overflow-hidden">
                                                <button onClick={() => removeArrayItem('prizes', idx)} className="absolute top-4 right-4 text-indigo-300 hover:text-red-500 transition-colors">
                                                    <X size={20} />
                                                </button>
                                                <div className="flex gap-6 mb-6">
                                                    <input
                                                        type="text"
                                                        value={prize.icon}
                                                        onChange={e => handleArrayFieldChange('prizes', idx, 'icon', e.target.value)}
                                                        className="w-20 h-20 bg-white shadow-inner rounded-3xl text-center text-4xl border border-indigo-100"
                                                    />
                                                    <div className="flex-1">
                                                        <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Prize Category</label>
                                                        <input
                                                            type="text"
                                                            value={prize.title}
                                                            onChange={e => handleArrayFieldChange('prizes', idx, 'title', e.target.value)}
                                                            className="w-full px-5 py-3 bg-white border border-indigo-100 rounded-2xl text-sm font-bold text-indigo-900"
                                                            placeholder="e.g. Gold Medalist"
                                                        />
                                                    </div>
                                                </div>
                                                <textarea
                                                    value={prize.description}
                                                    onChange={e => handleArrayFieldChange('prizes', idx, 'description', e.target.value)}
                                                    className="w-full px-5 py-4 bg-white border border-indigo-100 rounded-2xl text-sm italic text-gray-600 min-h-[100px]"
                                                    placeholder="Specify the benefits and criteria for this reward..."
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Certified Benchmarks</h3>
                                        <button
                                            onClick={() => addArrayItem('winners', { rank: formData.winners.length + 1, name: '', userId: '', prize: '' })}
                                            className="px-6 py-2 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all font-bold text-xs"
                                        >
                                            + ASSIGN WINNER
                                        </button>
                                    </div>
                                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                                        <table className="w-full border-collapse">
                                            <thead>
                                                <tr className="bg-gray-50/50">
                                                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Merit Rank</th>
                                                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Candidate ID/Email</th>
                                                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Assigned Reward</th>
                                                    <th className="px-8 py-5 w-16"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {formData.winners.map((winner, idx) => (
                                                    <tr key={winner.id || idx} className="hover:bg-emerald-50/30 transition-all">
                                                        <td className="px-8 py-6">
                                                            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 flex items-center justify-center rounded-2xl font-black text-lg">
                                                                {winner.rank}
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <input
                                                                type="text"
                                                                value={winner.userId || winner.name}
                                                                onChange={e => handleArrayFieldChange('winners', idx, 'userId', e.target.value)}
                                                                className="w-full px-4 py-2 border border-gray-100 rounded-xl text-sm font-bold text-gray-800"
                                                                placeholder="Search User..."
                                                            />
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <input
                                                                type="text"
                                                                value={winner.prize}
                                                                onChange={e => handleArrayFieldChange('winners', idx, 'prize', e.target.value)}
                                                                className="w-full px-4 py-2 border border-gray-100 rounded-xl text-sm font-medium text-gray-600"
                                                                placeholder="Selection Prize..."
                                                            />
                                                        </td>
                                                        <td className="px-8 py-6 text-right">
                                                            <button onClick={() => removeArrayItem('winners', idx)} className="p-2 text-red-300 hover:text-red-500">
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <FormModal
                isOpen={showQuestionModal}
                onClose={() => setShowQuestionModal(false)}
                title="Create New Question"
                onSubmit={handleQuestionSubmit}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Question Text *</label>
                        <RichTextEditor
                            value={questionFormData.text}
                            onChange={val => setQuestionFormData({ ...questionFormData, text: val })}
                            placeholder="Enter question text..."
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                                value={questionFormData.type}
                                onChange={e => setQuestionFormData({ ...questionFormData, type: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white font-medium"
                            >
                                <option value="multiple_choice">Multiple Choice</option>
                                <option value="true_false">True/False</option>
                                <option value="short_answer">Short Answer</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty Level</label>
                            <select
                                value={questionFormData.difficulty}
                                onChange={e => setQuestionFormData({ ...questionFormData, difficulty: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white font-medium"
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    {questionFormData.type === 'multiple_choice' && (
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Options & Correct Answer</label>
                            {questionFormData.options.map((opt, idx) => (
                                <div key={idx} className="flex gap-2 items-center">
                                    <input
                                        type="radio"
                                        name="correctAnswer"
                                        checked={questionFormData.correctAnswer === opt && opt !== ''}
                                        onChange={() => setQuestionFormData({ ...questionFormData, correctAnswer: opt })}
                                    />
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={e => handleOptionChange(idx, e.target.value)}
                                        className="flex-1 px-3 py-1 border border-gray-300 rounded-lg text-sm"
                                        placeholder={`Option ${idx + 1}`}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {questionFormData.type === 'true_false' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer</label>
                            <select
                                value={questionFormData.correctAnswer}
                                onChange={e => setQuestionFormData({ ...questionFormData, correctAnswer: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white font-bold"
                            >
                                <option value="">Select</option>
                                <option value="true">True</option>
                                <option value="false">False</option>
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                        <input
                            type="text"
                            value={questionFormData.tags}
                            onChange={e => setQuestionFormData({ ...questionFormData, tags: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none"
                            placeholder="Basic, Spiritual, Knowledge"
                        />
                    </div>
                </div>
            </FormModal>
        </div>
    );
};

export default CreateExam;
