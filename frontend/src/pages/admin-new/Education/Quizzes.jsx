import React, { useState, useEffect, useContext } from 'react';
import { Plus, Trash2, Edit, CheckSquare, X, BarChart2, TrendingUp, Users, CheckCircle, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { useData } from '../../../context/useData';
import { DataContext } from '../../../context/DataContext';
import { useCurrency } from '../../../context/CurrencyContext';
import AnalyticsGrid from '../../../components/admin/analytics/AnalyticsGrid';
import TrendingChart from '../../../components/admin/analytics/TrendingChart';
import TrendingModal from '../../../components/admin/analytics/TrendingModal';
import { getImageUrl } from '../../../utils/imageHelper';
import FormModal from '../../../components/FormModal';
import FileUploader from '../../../components/FileUploader';
import RichTextEditor from '../../../components/RichTextEditor';
import { Link } from 'react-router-dom';
import { contentService, mediaService } from '../../../services/api';
import api from '../../../services/api';

const parseArrayField = (field, defaultValue = []) => {
  if (!field) return defaultValue;
  if (Array.isArray(field)) return field;
  try {
    return JSON.parse(field);
  } catch {
    return defaultValue;
  }
};

const Quizzes = () => {
  const { quizCategories, addQuizCategory, deleteQuizCategory, questions, addQuestion, updateQuestion, refreshQuestions } = useData();
  const { currencySymbol } = useCurrency();
  const { getModuleAnalytics, getTrendingContent } = useContext(DataContext);
  const [courses, setCourses] = useState([]);

  // Pagination State
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1
  });

  const [analytics, setAnalytics] = useState(null);
  const [trending, setTrending] = useState([]);
  const [showTrendingModal, setShowTrendingModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showSelectionModal, setShowSelectionModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);

  // Bulk Select State
  const [selectedIds, setSelectedIds] = useState([]);
  const allSelected = quizzes.length > 0 && selectedIds.length === quizzes.length;
  const toggleSelectAll = () => setSelectedIds(allSelected ? [] : quizzes.map(q => q.id));
  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const result = await Swal.fire({
      title: `Delete ${selectedIds.length} Quiz(zes)?`,
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete all!'
    });
    if (!result.isConfirmed) return;
    try {
      await Promise.all(selectedIds.map(id => contentService.deleteQuiz(id)));
      toast.success(`${selectedIds.length} quiz(zes) deleted`);
      setSelectedIds([]);
      fetchQuizzes(pagination.page);
    } catch (err) {
      toast.error('Failed to delete some quizzes');
    }
  };
  const [editingQuestion, setEditingQuestion] = useState(null);

  // Separate pool for Quiz questions
  const [quizQuestions, setQuizQuestions] = useState([]);

  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    category: 'General Knowledge',
    difficulty: 'Medium',
    courseId: '', // Optional
    timeLimit: 30, // mins
    passingScore: 60, // percentage
    questions: [],
    price: 0,
    salePrice: 0,
    featured: false,
    isActive: true,
    image: '',
    startDate: null,
    endDate: null,
    resultDate: null,
    prizes: [],
    winners: [],
    studyMaterial: []
  });

  const [newCategory, setNewCategory] = useState({
    name: '',
    icon: '📝'
  });

  const [questionFormData, setQuestionFormData] = useState({
    text: '', type: 'multiple_choice', options: ['', '', '', ''], correctAnswer: '',
    tags: '', difficulty: 'Medium', attachment: '', marks: 1, scope: 'quiz'
  });

  const fetchQuizzes = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get('/quizzes', {
        params: { page, limit: pagination.limit }
      });
      const result = response.data;

      if (Array.isArray(result)) {
        setQuizzes(result);
        setPagination(prev => ({ ...prev, total: result.length, page }));
      } else if (result.success && result.data) {
        setQuizzes(result.data);
      } else {
        setQuizzes([]);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast.error("Failed to load quizzes.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await contentService.getCourses();
      if (res.data.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load courses for selection", err);
    }
  };

  const fetchQuizQuestions = async () => {
    try {
      const res = await api.get('/questions', { params: { scope: 'quiz' } });
      if (res.data.success) {
        setQuizQuestions(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch quiz questions", err);
    }
  };

  useEffect(() => {
    fetchQuizzes(pagination.page);
    fetchCourses();
    fetchQuizQuestions();
  }, [pagination.page]);

  const handleOptionChange = (index, value) => {
    const newOptions = [...questionFormData.options];
    newOptions[index] = value;
    setQuestionFormData({ ...questionFormData, options: newOptions });
  };

  const handleArrayFieldChange = (field, index, subField, value) => {
    const updated = [...parseArrayField(newQuiz[field])];
    if (updated[index]) {
      updated[index] = { ...updated[index], [subField]: value };
      setNewQuiz({ ...newQuiz, [field]: updated });
    }
  };

  const removeArrayField = (field, index) => {
    const updated = [...parseArrayField(newQuiz[field])];
    updated.splice(index, 1);
    setNewQuiz({ ...newQuiz, [field]: updated });
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (typeof getModuleAnalytics === 'function') {
        const data = await getModuleAnalytics('quiz');
        if (data) setAnalytics(data);
      }
      if (typeof getTrendingContent === 'function') {
        const trendingData = await getTrendingContent('quiz', 10);
        if (trendingData) setTrending(trendingData);
      }
    };
    fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetQuizForm = () => {
    setNewQuiz({
      title: '',
      description: '',
      category: 'General Knowledge',
      difficulty: 'Medium',
      courseId: '',
      timeLimit: 30,
      passingScore: 60,
      questions: [],
      price: 0,
      salePrice: 0,
      featured: false,
      isActive: true,
      image: '',
      startDate: null,
      endDate: null,
      resultDate: null,
      prizes: [],
      winners: [],
      studyMaterial: []
    });
    setEditingQuiz(null);
  };

  const handleQuizSubmit = async (e) => {
    // Handling form submission manually
    const payload = { ...newQuiz };

    // Fix for backend integer type error
    if (payload.courseId === "" || payload.courseId === "0") {
      payload.courseId = null;
    }

    // Ensure numeric values
    payload.price = Number(payload.price) || 0;
    payload.salePrice = Number(payload.salePrice) || 0;
    payload.timeLimit = Number(payload.timeLimit) || 0;
    payload.passingScore = Number(payload.passingScore) || 0;

    // Ensure JSON arrays
    payload.questions = parseArrayField(payload.questions);
    payload.prizes = parseArrayField(payload.prizes);
    payload.winners = parseArrayField(payload.winners);
    payload.studyMaterial = parseArrayField(payload.studyMaterial);

    // Basic validation
    if (!payload.title || !payload.description) {
      toast.error("Title and Description are required");
      return;
    }

    try {
      setUploading(true);
      if (editingQuiz) {
        await contentService.updateQuiz(editingQuiz.id, payload);
        toast.success("Quiz updated successfully");
      } else {
        await contentService.createQuiz(payload);
        toast.success("Quiz created successfully");
      }
      setShowQuizModal(false);
      resetQuizForm();
      fetchQuizzes(pagination.page);
    } catch (error) {
      toast.error("Failed to save quiz: " + (error.response?.data?.message || error.message));
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleEditQuiz = (quiz) => {
    setEditingQuiz(quiz);
    const safeParse = (field) => parseArrayField(field, []);
    setNewQuiz({
      ...quiz,
      courseId: quiz.courseId || '', // Handle null
      questions: safeParse(quiz.questions),
      prizes: safeParse(quiz.prizes),
      winners: safeParse(quiz.winners),
      studyMaterial: safeParse(quiz.studyMaterial)
    });
    setShowQuizModal(true);
  };

  const handleDeleteQuiz = async (id) => {
    try {
      await contentService.deleteQuiz(id);
      toast.success("Quiz deleted");
      fetchQuizzes(pagination.page);
    } catch (error) {
      toast.error("Failed to delete quiz");
    }
  };

  const handleCategorySubmit = () => {
    addQuizCategory(newCategory);
    setShowCategoryModal(false);
    setNewCategory({ name: '', icon: '📝' });
  };

  // Question Management
  const resetQuestionForm = () => {
    setQuestionFormData({
      text: '', type: 'multiple_choice', options: ['', '', '', ''], correctAnswer: '',
      tags: '', difficulty: 'Medium', attachment: '', marks: 1, scope: 'quiz'
    });
    setEditingQuestion(null);
  };

  const handleQuestionSubmit = async (e) => {
    e?.preventDefault?.();
    const formData = questionFormData;
    const dataToSubmit = {
      ...formData,
      tags: typeof formData.tags === 'string' ? formData.tags.split(',').map(t => t.trim()) : formData.tags,
      category: newQuiz.category || 'General',
      scope: 'quiz' // Enforce scope
    };

    try {
      if (editingQuestion) {
        await updateQuestion(editingQuestion.id, dataToSubmit);
      } else {
        const res = await addQuestion(dataToSubmit);
        if (res?.success && res?.data) {
          setNewQuiz(prev => {
            const currentQuestions = parseArrayField(prev.questions);
            return { ...prev, questions: [...currentQuestions, res.data.id] };
          });
          // Refresh local question pool
          await fetchQuizQuestions();
        } else {
          throw new Error('Failed to create question');
        }
      }
      setShowQuestionModal(false);
      resetQuestionForm();
      toast.success(editingQuestion ? "Question updated" : "Question added");
    } catch (error) {
      console.error('Question submit error:', error);
      toast.error('Failed to save question');
    }
  };

  const toggleQuestionSelection = (questionId) => {
    const currentQuestions = parseArrayField(newQuiz.questions);
    if (currentQuestions.includes(questionId)) {
      setNewQuiz({ ...newQuiz, questions: currentQuestions.filter(id => id !== questionId) });
    } else {
      setNewQuiz({ ...newQuiz, questions: [...currentQuestions, questionId] });
    }
  };

  return (
    <div>
      <AnalyticsGrid
        metrics={[
          { title: 'Total Quizzes', value: analytics?.totalItems || quizzes.length, icon: BarChart2, color: 'indigo' },
          { title: 'Total Attempts', value: analytics?.totalAttempts?.toLocaleString() || '0', icon: Users, color: 'blue' },
          { title: 'Pass Rate', value: analytics?.passRate ? `${analytics.passRate}%` : '0%', icon: CheckCircle, color: 'green' },
          { title: 'Active', value: quizzes.filter(q => q.isActive).length, icon: CheckSquare, color: 'purple' }
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px', marginBottom: '32px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Participation Trends</h3>
            <button
              onClick={() => setShowTrendingModal(true)}
              style={{ background: 'none', border: 'none', color: '#4F46E5', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}
            >
              <TrendingUp size={16} /> View Top 50
            </button>
          </div>
          <TrendingChart data={trending.length > 0 ? trending : quizzes.slice(0, 8)} dataKey="totalAttempts" />
        </div>
        <div style={{ backgroundColor: '#0c2d50', borderRadius: '12px', padding: '24px', color: 'white', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 12px 0' }}>Quiz Insights</h3>
          <p style={{ fontSize: '0.9rem', color: '#E5E7EB', lineHeight: 1.5, flex: 1 }}>
            Standalone quizzes are gaining traction. Consider bundling them with course sales.
          </p>
        </div>
      </div>

      {/* Quiz Categories Section */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-lg)' }}>
          <h3>Quiz Categories</h3>
          <button onClick={() => setShowCategoryModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: '#F3F4F6', color: '#374151', border: '1px solid #D1D5DB', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
            <Plus size={16} /> Add Category
          </button>
        </div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {(quizCategories || []).map(cat => (
            <div key={cat.id} className="card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '12px', minWidth: '150px' }}>
              <span style={{ fontSize: '1.5rem' }}>{cat.icon || '📝'}</span>
              <span style={{ fontWeight: 500 }}>{cat.name}</span>
              <button onClick={() => deleteQuizCategory(cat.id)} style={{ marginLeft: 'auto', border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz List Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h3 style={{ margin: 0 }}>Quiz Management</h3>
            {selectedIds.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: '8px', padding: '6px 12px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#92400E' }}>{selectedIds.length} selected</span>
                <button
                  onClick={handleBulkDelete}
                  style={{ fontSize: '0.8rem', padding: '4px 10px', backgroundColor: '#EF4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Trash2 size={13} /> Delete All
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  style={{ fontSize: '0.8rem', padding: '4px 8px', backgroundColor: '#F3F4F6', border: '1px solid #D1D5DB', borderRadius: '4px', cursor: 'pointer' }}
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>
          <Link
            to="/admin/education/quizzes/create"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', textDecoration: 'none' }}
          >
            <Plus size={18} /> Create Quiz
          </Link>
        </div>

        <div>
          {quizzes.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.85rem', color: '#6B7280' }}>Select all ({quizzes.length})</span>
            </div>
          )}
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280' }}>Loading quizzes...</div>
          ) : (
            <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
              {quizzes.length > 0 ? quizzes.map(quiz => (
                <div key={quiz.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--spacing-lg)', border: selectedIds.includes(quiz.id) ? '2px solid #3B82F6' : '1px solid #E5E7EB', transition: 'border 0.15s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(quiz.id)}
                      onChange={() => toggleSelect(quiz.id)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <div style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid #E5E7EB', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {quiz.image ? <img src={getImageUrl(quiz.image)} alt={quiz.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '24px' }}>📝</span>}
                    </div>
                    <div>
                      <h4 style={{ marginBottom: '4px', fontSize: '1.1rem' }}>{quiz.title}</h4>
                      <div style={{ display: 'flex', gap: '12px', color: '#6B7280', fontSize: '0.9rem' }}>
                        <span>{quiz.category}</span>
                        <span>•</span>
                        <span>{quiz.difficulty}</span>
                        <span>•</span>
                        <span>{quiz.timeLimit} mins</span>
                        <span>•</span>
                        <span style={{ color: quiz.courseId ? '#4F46E5' : '#2563EB', fontWeight: 500 }}>
                          {quiz.courseId ? 'Linked to Course' : 'Standalone'}
                        </span>
                        <span>•</span>
                        <span>{parseArrayField(quiz.questions).length} Qs</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link
                      to={`/admin/education/quizzes/${quiz.id}`}
                      style={{ padding: '8px', border: '1px solid #E5E7EB', borderRadius: '4px', cursor: 'pointer', color: '#4B5563', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Edit size={18} />
                    </Link>
                    <button onClick={() => {
                      Swal.fire({
                        title: 'Are you sure?',
                        text: "You won't be able to revert this!",
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#d33',
                        cancelButtonColor: '#3085d6',
                        confirmButtonText: 'Yes, delete it!'
                      }).then((result) => {
                        if (result.isConfirmed) handleDeleteQuiz(quiz.id);
                      });
                    }} style={{ padding: '8px', border: '1px solid #FCA5A5', color: '#B91C1C', borderRadius: '4px', cursor: 'pointer', background: '#FEF2F2' }}><Trash2 size={18} /></button>
                  </div>
                </div>
              )) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280', fontStyle: 'italic', background: '#F9FAFB', borderRadius: '8px' }}>
                  No quizzes found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Quiz Modal */}
      <FormModal isOpen={showQuizModal} onClose={() => setShowQuizModal(false)} title={editingQuiz ? 'Edit Quiz' : 'Create New Quiz'} onSubmit={handleQuizSubmit} isLoading={uploading}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Quiz Title *</label>
          <input type="text" required value={newQuiz.title} onChange={e => setNewQuiz({ ...newQuiz, title: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Description *</label>
          <textarea
            required
            value={newQuiz.description}
            onChange={e => setNewQuiz({ ...newQuiz, description: e.target.value })}
            style={{ width: '100%', minHeight: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
            placeholder="Enter elaborate quiz description..."
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(150px, 1fr) minmax(100px, 0.5fr)', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Category</label>
            <select value={newQuiz.category} onChange={e => setNewQuiz({ ...newQuiz, category: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}>
              <option value="General Knowledge">General Knowledge</option>
              {(quizCategories || []).map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Difficulty</label>
            <select value={newQuiz.difficulty} onChange={e => setNewQuiz({ ...newQuiz, difficulty: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Duration (mins)</label>
            <input type="number" required value={newQuiz.timeLimit} onFocus={e => e.target.select()} onChange={e => setNewQuiz({ ...newQuiz, timeLimit: Number(e.target.value) || 0 })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} />
          </div>
        </div>
        <div>
          <FileUploader
            label="Quiz Thumbnail"
            accept="image/*"
            value={newQuiz.image}
            onChange={(url) => setNewQuiz({ ...newQuiz, image: url })}
          />
        </div>

        {/* Optional Linking */}
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Link to Course (Optional)</label>
          <select value={newQuiz.courseId} onChange={e => setNewQuiz({ ...newQuiz, courseId: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}>
            <option value="">-- Standalone Quiz --</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
          <p style={{ fontSize: '0.8rem', color: '#6B7280', marginTop: '4px' }}>Leave empty if this is a general/standalone quiz.</p>
        </div>

        {/* Pricing */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Price ({currencySymbol}) </label>
            <input
              type="number"
              min="0"
              value={newQuiz.price}
              onFocus={e => e.target.select()}
              onChange={e => setNewQuiz({ ...newQuiz, price: Number(e.target.value) || 0 })}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
              placeholder="0 for Free"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Passing Score (%)</label>
            <input type="number" min="0" max="100" value={newQuiz.passingScore} onFocus={e => e.target.select()} onChange={e => setNewQuiz({ ...newQuiz, passingScore: Number(e.target.value) || 0 })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} />
          </div>
        </div>

        {/* Date Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Start Date (Optional)</label>
            <input
              type="datetime-local"
              value={newQuiz.startDate ? new Date(newQuiz.startDate).toISOString().slice(0, 16) : ''}
              onChange={e => setNewQuiz({ ...newQuiz, startDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB', fontSize: '0.85rem' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>End Date (Optional)</label>
            <input
              type="datetime-local"
              value={newQuiz.endDate ? new Date(newQuiz.endDate).toISOString().slice(0, 16) : ''}
              onChange={e => setNewQuiz({ ...newQuiz, endDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB', fontSize: '0.85rem' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Result Date (Optional)</label>
            <input
              type="datetime-local"
              value={newQuiz.resultDate ? new Date(newQuiz.resultDate).toISOString().slice(0, 16) : ''}
              onChange={e => setNewQuiz({ ...newQuiz, resultDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        {/* Prizes Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Prizes ({parseArrayField(newQuiz.prizes).length})</label>
            <button
              type="button"
              onClick={() => {
                const newPrize = { id: `temp-${Date.now()}`, title: '', icon: 'gift', description: '' };
                const currentPrizes = parseArrayField(newQuiz.prizes);
                setNewQuiz({ ...newQuiz, prizes: [...currentPrizes, newPrize] });
              }}
              style={{ fontSize: '0.8rem', padding: '4px 8px', background: '#F59E0B', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              + Add Prize
            </button>
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #D1D5DB', borderRadius: '4px', padding: '8px', backgroundColor: '#F9FAFB' }}>
            {newQuiz.prizes && parseArrayField(newQuiz.prizes).length > 0 ? (
              parseArrayField(newQuiz.prizes).map((prize, idx) => (
                <div key={prize.id || `prize-${idx}`} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 3fr auto', gap: '8px', marginBottom: '8px', padding: '8px', background: 'white', borderRadius: '4px' }}>
                  <input type="text" placeholder="Title" value={prize.title} onFocus={e => e.target.select()} onChange={e => {
                    const updated = [...parseArrayField(newQuiz.prizes)];
                    updated[idx] = { ...updated[idx], title: e.target.value };
                    setNewQuiz({ ...newQuiz, prizes: updated });
                  }} style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px' }} />
                  <select value={prize.icon} onChange={e => {
                    const updated = [...parseArrayField(newQuiz.prizes)];
                    updated[idx].icon = e.target.value;
                    setNewQuiz({ ...newQuiz, prizes: updated });
                  }} style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px' }}>
                    <option value="gift">🎁</option>
                    <option value="award">🏆</option>
                    <option value="medal">🥇</option>
                  </select>
                  <input type="text" placeholder="Description" value={prize.description} onFocus={e => e.target.select()} onChange={e => {
                    const updated = [...parseArrayField(newQuiz.prizes)];
                    updated[idx] = { ...updated[idx], description: e.target.value };
                    setNewQuiz({ ...newQuiz, prizes: updated });
                  }} style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px' }} />
                  <button type="button" onClick={() => setNewQuiz({ ...newQuiz, prizes: parseArrayField(newQuiz.prizes).filter((_, i) => i !== idx) })} style={{ color: 'red', border: 'none', background: 'none' }}><X size={16} /></button>
                </div>
              ))
            ) : <div style={{ textAlign: 'center', color: '#9CA3AF' }}>No prizes</div>}
          </div>
        </div>

        {/* Winners Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Winners ({parseArrayField(newQuiz.winners).length})</label>
            <button
              type="button"
              onClick={() => {
                const currentWinners = parseArrayField(newQuiz.winners);
                setNewQuiz({ ...newQuiz, winners: [...currentWinners, { rank: currentWinners.length + 1, name: '', score: '' }] });
              }}
              style={{ fontSize: '0.8rem', padding: '4px 8px', background: '#10B981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              + Add Winner
            </button>
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #D1D5DB', borderRadius: '4px', padding: '8px', backgroundColor: '#F9FAFB' }}>
            {newQuiz.winners && parseArrayField(newQuiz.winners).length > 0 ? (
              parseArrayField(newQuiz.winners).map((winner, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr auto', gap: '8px', marginBottom: '8px', padding: '8px', background: 'white', borderRadius: '4px' }}>
                  <input type="number" placeholder="Rank" value={winner.rank} onChange={e => {
                    const updated = [...parseArrayField(newQuiz.winners)];
                    updated[idx].rank = e.target.value;
                    setNewQuiz({ ...newQuiz, winners: updated });
                  }} style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px' }} />
                  <input type="text" placeholder="Name" value={winner.name} onChange={e => {
                    const updated = [...parseArrayField(newQuiz.winners)];
                    updated[idx].name = e.target.value;
                    setNewQuiz({ ...newQuiz, winners: updated });
                  }} style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px' }} />
                  <button type="button" onClick={() => setNewQuiz({ ...newQuiz, winners: parseArrayField(newQuiz.winners).filter((_, i) => i !== idx) })} style={{ color: 'red', border: 'none', background: 'none' }}><X size={16} /></button>
                </div>
              ))
            ) : <div style={{ textAlign: 'center', color: '#9CA3AF' }}>No winners</div>}
          </div>
        </div>


        {/* Study Material Section */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Study Material ({parseArrayField(newQuiz.studyMaterial).length})</label>
            <button
              type="button"
              onClick={() => {
                const newMat = { title: '', url: '', type: 'pdf' };
                const currentMat = parseArrayField(newQuiz.studyMaterial);
                setNewQuiz({ ...newQuiz, studyMaterial: [...currentMat, newMat] });
              }}
              style={{ fontSize: '0.8rem', padding: '4px 8px', background: '#3B82F6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              + Add Material
            </button>
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #D1D5DB', borderRadius: '4px', padding: '8px', backgroundColor: '#F9FAFB' }}>
            {
              parseArrayField(newQuiz.studyMaterial).map((mat, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 2fr auto', gap: '8px', marginBottom: '8px', padding: '8px', background: 'white', borderRadius: '4px', border: '1px solid #E5E7EB' }}>
                  <input
                    type="text"
                    placeholder="Title"
                    value={mat.title}
                    onChange={e => handleArrayFieldChange('studyMaterial', idx, 'title', e.target.value)}
                    style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px', fontSize: '0.85rem' }}
                  />
                  <select
                    value={mat.type}
                    onChange={e => handleArrayFieldChange('studyMaterial', idx, 'type', e.target.value)}
                    style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px', fontSize: '0.85rem' }}
                  >
                    <option value="pdf">PDF</option>
                    <option value="link">Link</option>
                    <option value="video">Video</option>
                  </select>
                  <input
                    type="text"
                    placeholder="URL"
                    value={mat.url}
                    onChange={e => handleArrayFieldChange('studyMaterial', idx, 'url', e.target.value)}
                    style={{ padding: '6px', border: '1px solid #D1D5DB', borderRadius: '4px', fontSize: '0.85rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayField('studyMaterial', idx)}
                    style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                  >
                    ×
                  </button>
                </div>
              ))
            }
            {parseArrayField(newQuiz.studyMaterial).length === 0 && <div style={{ padding: '16px', color: '#9CA3AF', textAlign: 'center', fontStyle: 'italic' }}>No study material added yet.</div>}
          </div>
        </div>

        {/* Questions Section */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Questions ({parseArrayField(newQuiz.questions).length})</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setShowSelectionModal(true)} style={{ fontSize: '0.8rem', padding: '4px 8px', background: '#F3F4F6', border: '1px solid #D1D5DB', borderRadius: '4px', cursor: 'pointer' }}>Select Existing</button>
              <button type="button" onClick={() => { resetQuestionForm(); setShowQuestionModal(true); }} style={{ fontSize: '0.8rem', padding: '4px 8px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Create New</button>
            </div>
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #D1D5DB', borderRadius: '4px', padding: '8px', backgroundColor: '#F9FAFB' }}>
            {newQuiz.questions && parseArrayField(newQuiz.questions).length > 0 ? (
              quizQuestions.filter(q => parseArrayField(newQuiz.questions).includes(q.id)).map(q => (
                <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', borderBottom: '1px solid #E5E7EB', background: 'white', marginBottom: '4px', borderRadius: '4px' }}>
                  <span style={{ flex: 1, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} dangerouslySetInnerHTML={{ __html: q.text }}></span>
                  <span style={{ fontSize: '0.75rem', padding: '2px 6px', backgroundColor: '#F3F4F6', borderRadius: '4px' }}>{q.type}</span>
                  <button type="button" onClick={() => toggleQuestionSelection(q.id)} style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
                </div>
              ))
            ) : (
              <div style={{ padding: '16px', color: '#9CA3AF', textAlign: 'center', fontStyle: 'italic' }}>No questions added yet.</div>
            )}
          </div>
        </div>


        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', marginTop: '16px' }}>
          <input
            type="checkbox"
            id="featuredQuiz"
            checked={newQuiz.featured || false}
            onChange={e => setNewQuiz({ ...newQuiz, featured: e.target.checked })}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label htmlFor="featuredQuiz" style={{ cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>Featured Quiz</label>
        </div>
      </FormModal>

      {/* Category Modal */}
      <FormModal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title="Add Quiz Category" onSubmit={handleCategorySubmit}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Category Name *</label>
          <input type="text" required value={newCategory.name} onChange={e => setNewCategory({ ...newCategory, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Icon</label>
          <input type="text" value={newCategory.icon} onChange={e => setNewCategory({ ...newCategory, icon: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} placeholder="e.g. 📝" />
        </div>
      </FormModal>



      {/* Selection Modal - Custom Overlay */}
      {
        showSelectionModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '16px' }}>
            <div className="card w-full max-w-2xl" style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: '24px', backgroundColor: 'white', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0 }}>Select Questions</h3>
                <button onClick={() => setShowSelectionModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #E5E7EB', borderRadius: '4px' }}>
                {quizQuestions.map(q => (
                  <button
                    type="button"
                    key={q.id}
                    onClick={() => toggleQuestionSelection(q.id)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: 'none', borderBottom: '1px solid #F3F4F6', cursor: 'pointer', backgroundColor: (newQuiz.questions || []).includes(q.id) ? '#EFF6FF' : 'white', textAlign: 'left' }}
                  >
                    <div style={{ width: '20px', height: '20px', borderRadius: '4px', border: '1px solid #D1D5DB', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: (newQuiz.questions || []).includes(q.id) ? 'var(--color-primary)' : 'white' }}>
                      {(newQuiz.questions || []).includes(q.id) && <CheckSquare size={14} color="white" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.95rem', marginBottom: '4px' }} dangerouslySetInnerHTML={{ __html: q.text }} />
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', backgroundColor: '#F3F4F6', borderRadius: '12px' }}>{q.type}</span>
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', backgroundColor: '#F3F4F6', borderRadius: '12px' }}>{q.difficulty}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: '16px', textAlign: 'right' }}>
                <button onClick={() => setShowSelectionModal(false)} style={{ padding: '8px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>Done</button>
              </div>
            </div>
          </div>
        )
      }

      {/* Manual Question Form - Custom Overlay */}
      {
        showQuestionModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '16px' }}>
            <div className="card w-full max-w-3xl" style={{ maxHeight: '90vh', overflowY: 'auto', padding: '24px', backgroundColor: 'white', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>{editingQuestion ? 'Edit Question' : 'Create New Question'}</h3>
                <button onClick={() => setShowQuestionModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#6B7280' }}><X size={24} /></button>
              </div>
              <form onSubmit={handleQuestionSubmit} style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Question Text *</label>
                  <RichTextEditor
                    value={questionFormData.text}
                    onChange={content => setQuestionFormData({ ...questionFormData, text: content })}
                    placeholder="Enter question text..."
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Type</label>
                    <select value={questionFormData.type} onChange={e => setQuestionFormData({ ...questionFormData, type: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}>
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true-false">True/False</option>
                      <option value="short-answer">Short Answer</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Difficulty</label>
                    <select value={questionFormData.difficulty} onChange={e => setQuestionFormData({ ...questionFormData, difficulty: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}>
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>
                </div>

                {questionFormData.type === 'multiple_choice' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Options</label>
                      <span style={{ fontSize: '0.8rem', color: '#6B7280' }}>Select the radio button for the correct answer</span>
                    </div>
                    {questionFormData.options.map((option, index) => (
                      <div key={`option-${index}`} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                        <input
                          type="radio"
                          name="correctAnswer"
                          checked={String(questionFormData.correctAnswer) === String(index)}
                          onChange={() => setQuestionFormData({ ...questionFormData, correctAnswer: String(index) })}
                          style={{ cursor: 'pointer' }}
                          title="Mark as correct answer"
                        />
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => handleOptionChange(index, e.target.value)}
                          placeholder={`Option ${index + 1}`}
                          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {questionFormData.type === 'true-false' && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Correct Answer</label>
                    <div style={{ display: 'flex', gap: '16px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="tfAnswer"
                          checked={String(questionFormData.correctAnswer) === 'true'}
                          onChange={() => setQuestionFormData({ ...questionFormData, correctAnswer: 'true' })}
                        />
                        {' '}True
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="tfAnswer"
                          checked={String(questionFormData.correctAnswer) === 'false'}
                          onChange={() => setQuestionFormData({ ...questionFormData, correctAnswer: 'false' })}
                        />
                        {' '}False
                      </label>
                    </div>
                  </div>
                )}
                {questionFormData.type === 'short-answer' && (
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Correct Answer (Keywords/Exact Match)</label>
                    <input
                      type="text"
                      value={questionFormData.correctAnswer}
                      onChange={(e) => setQuestionFormData({ ...questionFormData, correctAnswer: e.target.value })}
                      placeholder="Enter the correct answer..."
                      style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Marks / Points</label>
                  <input
                    type="number"
                    min="1"
                    value={questionFormData.marks}
                    onChange={e => setQuestionFormData({ ...questionFormData, marks: parseInt(e.target.value) || 1 })}
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Tags (comma separated)</label>
                  <input type="text" value={questionFormData.tags} onChange={e => setQuestionFormData({ ...questionFormData, tags: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Attachment (Optional)</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder="File URL"
                      value={questionFormData.attachment || ''}
                      onChange={e => setQuestionFormData({ ...questionFormData, attachment: e.target.value })}
                      style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #D1D5DB' }}
                    />
                    <label style={{ cursor: 'pointer', padding: '8px 12px', backgroundColor: '#F3F4F6', border: '1px solid #D1D5DB', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                      <span>📎 Upload</span>
                      <input
                        type="file"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setUploading(true);
                            try {
                              const res = await mediaService.uploadFile(file, 'question_attachments');
                              if (res && res.success) {
                                setQuestionFormData({ ...questionFormData, attachment: res.data.url });
                              }
                            } catch (err) {
                              console.error("Upload failed", err);
                            } finally {
                              setUploading(false);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                  {questionFormData.attachment && (
                    <a href={questionFormData.attachment} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: '#3B82F6', marginTop: '4px', display: 'inline-block' }}>
                      View attached file
                    </a>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #E5E7EB' }}>
                  <button type="button" onClick={() => setShowQuestionModal(false)} style={{ padding: '10px 20px', border: '1px solid #D1D5DB', borderRadius: '6px', background: 'white', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
                  <button type="submit" style={{ padding: '10px 20px', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 }}>{editingQuestion ? 'Update Question' : 'Add Question'}</button>
                </div>
              </form>
            </div>
          </div>
        )
      }
    </div>
  );
};

export default Quizzes;