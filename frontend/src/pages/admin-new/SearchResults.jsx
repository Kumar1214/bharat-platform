import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { FiSearch, FiUser, FiBook, FiShoppingBag, FiFileText, FiActivity } from 'react-icons/fi';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!query) return;

        const fetchResults = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await api.get('/admin/search', { params: { q: query } });
                setResults(response.data.data);
            } catch (err) {
                console.error("Search failed", err);
                setError("Failed to fetch search results");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [query]);

    if (!query) {
        return (
            <div className="p-6 text-center text-gray-500">
                <FiSearch size={48} className="mx-auto mb-4 opacity-50" />
                <p>Please enter a search term.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="p-6 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0c2d50]"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 text-center text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    if (!results) return null;

    const { users, courses, products, exams, quizzes } = results;
    const hasResults = (users?.length || 0) + (courses?.length || 0) + (products?.length || 0) + (exams?.length || 0) + (quizzes?.length || 0) > 0;

    if (!hasResults) {
        return (
            <div className="p-6 text-center text-gray-500">
                <FiSearch size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No results found for "{query}"</p>
                <p className="text-sm mt-1">Try different keywords.</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Search Results for "{query}"</h1>

            {/* Users */}
            {users?.length > 0 && (
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                        <FiUser className="text-[#0c2d50]" />
                        <h2 className="text-lg font-semibold text-gray-800">Users ({users.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {users.map(user => (
                            <div key={user.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-900">{user.name}</p>
                                    <p className="text-sm text-gray-500">{user.email}</p>
                                </div>
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full uppercase">{user.role}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Courses */}
            {courses?.length > 0 && (
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                        <FiBook className="text-[#0c2d50]" />
                        <h2 className="text-lg font-semibold text-gray-800">Courses ({courses.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {courses.map(course => (
                            <div key={course.id} className="p-4 hover:bg-gray-50 transition-colors">
                                <p className="font-medium text-gray-900">{course.title}</p>
                                <p className="text-sm text-gray-500">{course.category}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

             {/* Products */}
             {products?.length > 0 && (
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                        <FiShoppingBag className="text-[#0c2d50]" />
                        <h2 className="text-lg font-semibold text-gray-800">Products ({products.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {products.map(product => (
                            <div key={product.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-900">{product.name}</p>
                                    <p className="text-sm text-gray-500">{product.category}</p>
                                </div>
                                <span className="font-medium text-gray-900">₹{product.price}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Exams */}
            {exams?.length > 0 && (
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                        <FiFileText className="text-[#0c2d50]" />
                        <h2 className="text-lg font-semibold text-gray-800">Exams ({exams.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {exams.map(exam => (
                            <div key={exam.id} className="p-4 hover:bg-gray-50 transition-colors">
                                <p className="font-medium text-gray-900">{exam.title}</p>
                                <p className="text-sm text-gray-500">{exam.category}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Quizzes */}
            {quizzes?.length > 0 && (
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                        <FiActivity className="text-[#0c2d50]" />
                        <h2 className="text-lg font-semibold text-gray-800">Quizzes ({quizzes.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {quizzes.map(quiz => (
                            <div key={quiz.id} className="p-4 hover:bg-gray-50 transition-colors">
                                <p className="font-medium text-gray-900">{quiz.title}</p>
                                <p className="text-sm text-gray-500">{quiz.category}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default SearchResults;
