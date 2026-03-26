import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from './AuthContext.jsx';
import api, { bannerService } from '../services/api';

export const DataContext = createContext(null);

// Helper to fetch data from API with fallback
// Defined outside to guarantee stability
const useApiData = (endpoint, defaultData) => {
    const [data, setData] = useState(defaultData);
    const [loading, setLoading] = useState(true);

    // Use ref to keep defaultData stable without triggering re-effects
    const defaultDataRef = useRef(defaultData);

    const fetchData = useCallback(async () => {
        if (!endpoint) {
            setLoading(false);
            return;
        }
        // Don't set loading true causing re-renders if we already have data (optimistic)
        // Only set loading on initial fetch or explicit refresh would require a separate 'refresh' mode
        // For now, let's keep it simple but avoid the loop.

        try {
            const response = await api.get(`/${endpoint}`);
            if (response.data && response.data.success) {
                setData(response.data.data);
            } else {
                setData(response.data || defaultDataRef.current);
            }
        } catch (error) {
            console.warn(`Error fetching ${endpoint}:`, error.message);
        } finally {
            setLoading(false);
        }
    }, [endpoint]); // Removed defaultData from dependency to prevents loops

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return [data, setData, loading, fetchData];
};

export const DataProvider = ({ children }) => {
    const { user } = useAuth();

    // Stable default arrays to prevent re-renders if we passed [] directly to useApiData inside the loop
    // (Though useApiData refactor handles it, this is cleaner)
    const EMPTY_ARRAY = useMemo(() => [], []);
    const EMPTY_OBJ = useMemo(() => ({}), []);

    // State Management via API
    const [settings, , , refreshSettings] = useApiData('settings', EMPTY_OBJ);

    // Core Learning Data
    const [courses, , , refreshCourses] = useApiData('courses', EMPTY_ARRAY);
    const [courseCategories, , , refreshCourseCategories] = useApiData('course-categories', EMPTY_ARRAY);
    const [exams, , , refreshExams] = useApiData('exams', EMPTY_ARRAY);
    const [examCategories, , , refreshExamCategories] = useApiData('exam-categories', EMPTY_ARRAY);
    const [quizzes, , , refreshQuizzes] = useApiData('quizzes', EMPTY_ARRAY);
    const [quizCategories, , , refreshQuizCategories] = useApiData('quiz-categories', EMPTY_ARRAY);
    const [questionBanks, , , refreshQuestionBanks] = useApiData('question-banks', EMPTY_ARRAY);

    // Marketplace
    const [productCategories, , , refreshProductCategories] = useApiData('marketplace/categories', EMPTY_ARRAY);
    const [products, , , refreshProducts] = useApiData('products', EMPTY_ARRAY);

    // Entertainment
    const [music, , , refreshMusic] = useApiData('music', EMPTY_ARRAY);
    const [musicGenres, , , refreshMusicGenres] = useApiData('music-genres', EMPTY_ARRAY);
    const [podcasts, , , refreshPodcasts] = useApiData('podcasts', EMPTY_ARRAY);
    const [meditation, , , refreshMeditation] = useApiData('meditation', EMPTY_ARRAY);

    // Content
    const [news, , , refreshNews] = useApiData('news', EMPTY_ARRAY);
    const [knowledgebase, , , refreshKnowledgebase] = useApiData('v1/content/knowledgebase', EMPTY_ARRAY);
    const [knowledgebaseCategories, , , refreshKnowledgebaseCategories] = useApiData('v1/content/knowledgebase/categories', EMPTY_ARRAY);

    // Gaushala
    const [gaushalas, , , refreshGaushalas] = useApiData('gaushalas', EMPTY_ARRAY);
    const [cows, , , refreshCows] = useApiData('cows', EMPTY_ARRAY);

    // Admin/Role specific
    const [users, , , refreshUsers] = useApiData(user?.role === 'admin' ? 'users' : null, EMPTY_ARRAY);
    const [orders, , , refreshOrders] = useApiData((user?.role === 'admin' || user?.role === 'vendor') ? 'orders' : null, EMPTY_ARRAY);
    const [questions, , , refreshQuestions] = useApiData((user?.role === 'admin' || user?.role === 'instructor') ? 'questions' : null, EMPTY_ARRAY);

    // Banners & Sliders consolidated
    const [banners, setBanners] = useState([]);
    const refreshBanners = useCallback(async () => {
        try {
            const response = await bannerService.getBanners();
            if (response.data.success) {
                setBanners(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching banners:', error);
        }
    }, []);

    useEffect(() => { refreshBanners(); }, [refreshBanners]);

    const homeSliders = useMemo(() => banners.filter(b => b.placement === 'home'), [banners]);
    const advertisements = useMemo(() => banners.filter(b => ['sidebar', 'home-top', 'checkout', 'astrology'].includes(b.placement)), [banners]);

    // Analytics & Engagement
    const trackEngagement = useCallback(async (module, id, action, platform = null) => {
        if (!module || !id || !action) {
            console.warn('trackEngagement called with invalid parameters:', { module, id, action });
            return { success: false, error: 'Invalid parameters' };
        }

        try {
            const body = platform ? { platform } : null;
            const response = await api.post(`/analytics/${module}/${id}/${action}`, body);
            return response.data;
        } catch (error) {
            console.error(`Error tracking ${action} for ${module}:`, error);
            return { success: false, error: error.message };
        }
    }, []);

    const getModuleAnalytics = useCallback(async (module) => {
        try {
            const response = await api.get(`/analytics/${module}/overview`);
            const data = response.data;
            return data.success ? data.data : null;
        } catch (error) { console.error(`Error fetching analytics for ${module}:`, error); }
    }, []);

    const getTrendingContent = useCallback(async (module, limit = 10) => {
        try {
            const response = await api.get(`/analytics/${module}/trending?limit=${limit}`);
            const data = response.data;
            return data.success ? data.data : [];
        } catch (error) {
            console.error(`Error fetching trending for ${module}:`, error);
            return [];
        }
    }, []);


    // Generic CRUD wrappers - Memoized
    const createItem = useCallback(async (endpoint, data, refreshFn) => {
        const res = await api.post(`/${endpoint}`, data);
        if (refreshFn) refreshFn();
        return res.data;
    }, []);

    const updateItem = useCallback(async (endpoint, id, data, refreshFn) => {
        const res = await api.put(`/${endpoint}/${id}`, data);
        if (refreshFn) refreshFn();
        return res.data;
    }, []);

    const deleteItem = useCallback(async (endpoint, id, refreshFn) => {
        const res = await api.delete(`/${endpoint}/${id}`);
        if (refreshFn) refreshFn();
        return res.data;
    }, []);

    // Helper builders to avoid creating new functions on every render
    // We memoize the return value of DataProvider
    const value = useMemo(() => ({
        settings,
        refreshSettings,
        courses,
        refreshCourses,
        addCourse: (d) => createItem('courses', d, refreshCourses),
        updateCourse: (id, d) => updateItem('courses', id, d, refreshCourses),
        deleteCourse: (id) => deleteItem('courses', id, refreshCourses),
        courseCategories,
        refreshCourseCategories,
        addCourseCategory: (d) => createItem('course-categories', d, refreshCourseCategories),
        updateCourseCategory: (id, d) => updateItem('course-categories', id, d, refreshCourseCategories),
        deleteCourseCategory: (id) => deleteItem('course-categories', id, refreshCourseCategories),
        exams,
        refreshExams,
        addExam: (d) => createItem('exams', d, refreshExams),
        updateExam: (id, d) => updateItem('exams', id, d, refreshExams),
        deleteExam: (id) => deleteItem('exams', id, refreshExams),
        examCategories,
        refreshExamCategories,
        addExamCategory: (d) => createItem('exam-categories', d, refreshExamCategories),
        updateExamCategory: (id, d) => updateItem('exam-categories', id, d, refreshExamCategories),
        deleteExamCategory: (id) => deleteItem('exam-categories', id, refreshExamCategories),
        quizzes,
        refreshQuizzes,
        addQuiz: (d) => createItem('quizzes', d, refreshQuizzes),
        updateQuiz: (id, d) => updateItem('quizzes', id, d, refreshQuizzes),
        deleteQuiz: (id) => deleteItem('quizzes', id, refreshQuizzes),
        quizCategories,
        refreshQuizCategories,
        addQuizCategory: (d) => createItem('quiz-categories', d, refreshQuizCategories),
        updateQuizCategory: (id, d) => updateItem('quiz-categories', id, d, refreshQuizCategories),
        deleteQuizCategory: (id) => deleteItem('quiz-categories', id, refreshQuizCategories),
        products,
        refreshProducts,
        addProduct: (d) => createItem('products', d, refreshProducts),
        updateProduct: (id, d) => updateItem('products', id, d, refreshProducts),
        deleteProduct: (id) => deleteItem('products', id, refreshProducts),
        productCategories,
        refreshProductCategories,
        addProductCategory: (d) => createItem('marketplace/categories', d, refreshProductCategories),
        updateProductCategory: (id, d) => updateItem('marketplace/categories', id, d, refreshProductCategories),
        deleteProductCategory: (id) => deleteItem('marketplace/categories', id, refreshProductCategories),
        music,
        refreshMusic,
        addMusic: (d) => createItem('music', d, refreshMusic),
        updateMusic: (id, d) => updateItem('music', id, d, refreshMusic),
        deleteMusic: (id) => deleteItem('music', id, refreshMusic),
        musicGenres,
        refreshMusicGenres,
        addMusicGenre: (d) => createItem('music-genres', d, refreshMusicGenres),
        updateMusicGenre: (id, d) => updateItem('music-genres', id, d, refreshMusicGenres),
        deleteMusicGenre: (id) => deleteItem('music-genres', id, refreshMusicGenres),
        podcasts,
        refreshPodcasts,
        addPodcast: (d) => createItem('podcasts', d, refreshPodcasts),
        updatePodcast: (id, d) => updateItem('podcasts', id, d, refreshPodcasts),
        deletePodcast: (id) => deleteItem('podcasts', id, refreshPodcasts),
        meditation,
        refreshMeditation,
        addMeditation: (d) => createItem('meditation', d, refreshMeditation),
        updateMeditation: (id, d) => updateItem('meditation', id, d, refreshMeditation),
        deleteMeditation: (id) => deleteItem('meditation', id, refreshMeditation),
        news,
        refreshNews,
        addNews: (d) => createItem('news', d, refreshNews),
        updateNews: (id, d) => updateItem('news', id, d, refreshNews),
        deleteNews: (id) => deleteItem('news', id, refreshNews),
        knowledgebase,
        refreshKnowledgebase,
        knowledgebaseCategories,
        refreshKnowledgebaseCategories,
        addKnowledgebase: (d) => createItem('v1/content/knowledgebase', d, refreshKnowledgebase),
        updateKnowledgebase: (id, d) => updateItem('v1/content/knowledgebase', id, d, refreshKnowledgebase),
        deleteKnowledgebase: (id) => deleteItem('v1/content/knowledgebase', id, refreshKnowledgebase),
        gaushalas,
        refreshGaushalas,
        addGaushalas: (d) => createItem('gaushalas', d, refreshGaushalas),
        updateGaushalas: (id, d) => updateItem('gaushalas', id, d, refreshGaushalas),
        deleteGaushalas: (id) => deleteItem('gaushalas', id, refreshGaushalas),
        cows,
        refreshCows,
        addCow: (d) => createItem('cows', d, refreshCows),
        updateCow: (id, d) => updateItem('cows', id, d, refreshCows),
        deleteCow: (id) => deleteItem('cows', id, refreshCows),
        banners,
        refreshBanners,
        homeSliders,
        advertisements,
        addBanner: (d) => bannerService.createBanner(d).then(r => { refreshBanners(); return r.data; }),
        updateBanner: (id, d) => bannerService.updateBanner(id, d).then(r => { refreshBanners(); return r.data; }),
        deleteBanner: (id) => bannerService.deleteBanner(id).then(r => { refreshBanners(); return r.data; }),
        questions,
        refreshQuestions,
        addQuestion: (d) => createItem('questions', d, refreshQuestions),
        updateQuestion: (id, d) => updateItem('questions', id, d, refreshQuestions),
        deleteQuestion: (id) => deleteItem('questions', id, refreshQuestions),
        users,
        refreshUsers,
        addUser: (d) => createItem('users', d, refreshUsers),
        updateUser: (id, d) => updateItem('users', id, d, refreshUsers),
        deleteUser: (id) => deleteItem('users', id, refreshUsers),
        questionBanks,
        refreshQuestionBanks,
        addQuestionBank: (d) => createItem('question-banks', d, refreshQuestionBanks),
        updateQuestionBank: (id, d) => updateItem('question-banks', id, d, refreshQuestionBanks),
        deleteQuestionBank: (id) => deleteItem('question-banks', id, refreshQuestionBanks),
        deleteQuestionBanks: (ids) => Promise.all(ids.map(id => api.delete(`/question-banks/${id}`))).then(refreshQuestionBanks),
        orders,
        refreshOrders,
        trackEngagement,
        getModuleAnalytics,
        getTrendingContent,
        loading: false
    }), [
        settings, courses, courseCategories, exams, examCategories, quizzes, quizCategories,
        products, productCategories, music, musicGenres, podcasts, meditation, news,
        knowledgebase, knowledgebaseCategories, gaushalas, cows, banners, homeSliders, advertisements,
        questions, users, orders, refreshSettings, refreshCourses, refreshCourseCategories,
        refreshExams, refreshExamCategories, refreshQuizzes, refreshQuizCategories,
        refreshProducts, refreshProductCategories, refreshMusic, refreshMusicGenres,
        refreshPodcasts, refreshMeditation, refreshNews, refreshKnowledgebase, refreshKnowledgebaseCategories,
        refreshGaushalas, refreshCows, refreshBanners, refreshQuestions, refreshUsers, refreshOrders,
        trackEngagement, getModuleAnalytics, getTrendingContent,
        createItem, updateItem, deleteItem
    ]);

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};

