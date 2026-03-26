import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { searchService } from '../services/api';
import {
    Search, Book, ShoppingBag, FileText, Activity, Music,
    Headphones, Heart, Newspaper, HelpCircle, Home, Loader,
    ChevronDown, Filter, X
} from 'lucide-react';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const query = searchParams.get('q');
    const [allResults, setAllResults] = useState([]);
    const [displayedResults, setDisplayedResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [itemsToShow, setItemsToShow] = useState(12);
    const [hasMore, setHasMore] = useState(false);

    useEffect(() => {
        if (!query) return;

        const fetchResults = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await searchService.globalSearch(query);
                const results = response.data.results || [];
                setAllResults(results);
                setDisplayedResults(results.slice(0, itemsToShow));
                setHasMore(results.length > itemsToShow);
            } catch (err) {
                console.error("Search failed", err);
                setError("Failed to fetch search results");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [query]);

    useEffect(() => {
        // Filter and update displayed results when filter changes
        let filtered = allResults;
        if (selectedFilter !== 'all') {
            filtered = allResults.filter(r => r.type === selectedFilter);
        }
        setDisplayedResults(filtered.slice(0, itemsToShow));
        setHasMore(filtered.length > itemsToShow);
    }, [selectedFilter, itemsToShow, allResults]);

    const handleLoadMore = () => {
        const newItemsToShow = itemsToShow + 12;
        setItemsToShow(newItemsToShow);

        let filtered = allResults;
        if (selectedFilter !== 'all') {
            filtered = allResults.filter(r => r.type === selectedFilter);
        }
        setDisplayedResults(filtered.slice(0, newItemsToShow));
        setHasMore(filtered.length > newItemsToShow);
    };

    const getIconByType = (type) => {
        const icons = {
            course: Book,
            exam: FileText,
            quiz: Activity,
            product: ShoppingBag,
            music: Music,
            podcast: Headphones,
            meditation: Heart,
            news: Newspaper,
            knowledgebase: HelpCircle,
            gaushala: Home
        };
        return icons[type] || Search;
    };

    const getCategoryColor = (type) => {
        const colors = {
            course: 'bg-blue-100 text-blue-800 border-blue-200',
            exam: 'bg-purple-100 text-purple-800 border-purple-200',
            quiz: 'bg-green-100 text-green-800 border-green-200',
            product: 'bg-orange-100 text-orange-800 border-orange-200',
            music: 'bg-pink-100 text-pink-800 border-pink-200',
            podcast: 'bg-indigo-100 text-indigo-800 border-indigo-200',
            meditation: 'bg-teal-100 text-teal-800 border-teal-200',
            news: 'bg-red-100 text-red-800 border-red-200',
            knowledgebase: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            gaushala: 'bg-emerald-100 text-emerald-800 border-emerald-200'
        };
        return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const handleResultClick = (result) => {
        if (result.url) {
            navigate(result.url);
        }
    };

    // Get unique content types for filters
    const contentTypes = ['all', ...new Set(allResults.map(r => r.type))];
    const getTypeCount = (type) => {
        if (type === 'all') return allResults.length;
        return allResults.filter(r => r.type === type).length;
    };

    if (!query) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-20 sm:pt-24 md:pt-28 pb-12">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mx-auto text-center py-12 sm:py-16">
                        <Search size={56} className="sm:w-16 sm:h-16 mx-auto mb-6 text-gray-400" />
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">No Search Query</h2>
                        <p className="text-sm sm:text-base text-gray-600">Please enter a search term to find content.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-20 sm:pt-24 md:pt-28 pb-12">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mx-auto text-center py-12 sm:py-16">
                        <Loader size={40} className="sm:w-12 sm:h-12 mx-auto mb-4 text-purple-600 animate-spin" />
                        <p className="text-sm sm:text-base text-gray-600">Searching for "{query}"...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-20 sm:pt-24 md:pt-28 pb-12">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mx-auto py-12 sm:py-16">
                        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                            <p className="text-red-600 font-medium text-center">{error}</p>
                            <button
                                onClick={() => window.location.reload()}
                                className="mt-4 mx-auto block text-red-600 hover:text-red-700 underline text-sm sm:text-base"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const hasResults = allResults.length > 0;

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-6 sm:mb-8">
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                            Search Results
                        </h1>
                        <p className="text-sm sm:text-base text-gray-600">
                            {hasResults ? (
                                <>
                                    Found <span className="font-semibold text-purple-600">{allResults.length}</span> result{allResults.length !== 1 ? 's' : ''} for "<span className="font-semibold">{query}</span>"
                                </>
                            ) : (
                                <>No results found for "{query}"</>
                            )}
                        </p>
                    </div>

                    {hasResults && (
                        <>
                            {/* Filters - Responsive horizontal scroll on mobile */}
                            <div className="mb-6 sm:mb-8">
                                <div className="flex items-center gap-2 mb-3">
                                    <Filter size={18} className="text-gray-600 flex-shrink-0" />
                                    <h3 className="text-sm font-semibold text-gray-700">Filter by Type:</h3>
                                </div>
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {contentTypes.map((type) => {
                                        const count = getTypeCount(type);
                                        const isActive = selectedFilter === type;

                                        return (
                                            <button
                                                key={type}
                                                onClick={() => {
                                                    setSelectedFilter(type);
                                                    setItemsToShow(12);
                                                }}
                                                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm whitespace-nowrap transition-all flex-shrink-0 ${isActive
                                                    ? 'bg-purple-600 text-white shadow-md'
                                                    : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-300 hover:bg-purple-50'
                                                    }`}
                                            >
                                                <span className="capitalize">{type}</span>
                                                <span className={`px-1.5 py-0.5 rounded-full text-xs ${isActive ? 'bg-purple-500' : 'bg-gray-200'
                                                    }`}>
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                    {selectedFilter !== 'all' && (
                                        <button
                                            onClick={() => {
                                                setSelectedFilter('all');
                                                setItemsToShow(12);
                                            }}
                                            className="flex items-center gap-1 px-3 py-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs sm:text-sm flex-shrink-0"
                                        >
                                            <X size={14} />
                                            <span>Clear</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Results Grid - Responsive */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
                                {displayedResults.map((result, index) => {
                                    const Icon = getIconByType(result.type);
                                    const colorClass = getCategoryColor(result.type);

                                    return (
                                        <div
                                            key={`${result.type}-${result.id || index}`}
                                            onClick={() => handleResultClick(result)}
                                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                                        >
                                            {result.thumbnail && (
                                                <div className="aspect-video w-full overflow-hidden bg-gray-100">
                                                    <img
                                                        src={result.thumbnail}
                                                        alt={result.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                            )}
                                            <div className="p-4 sm:p-5">
                                                <div className="flex items-start justify-between gap-2 mb-3">
                                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                                        <Icon className="text-purple-600 flex-shrink-0" size={18} />
                                                        <span className={`px-2 py-1 text-xs font-medium rounded-md uppercase border ${colorClass}`}>
                                                            {result.type}
                                                        </span>
                                                    </div>
                                                </div>
                                                <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors mb-2 text-base sm:text-lg line-clamp-2">
                                                    {result.title}
                                                </h3>
                                                {result.description && (
                                                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mb-3">
                                                        {result.description}
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-2 text-purple-600 font-medium text-sm group-hover:gap-3 transition-all">
                                                    <span>View Details</span>
                                                    <ChevronDown size={16} className="rotate-[-90deg] group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Load More Button */}
                            {hasMore && (
                                <div className="text-center">
                                    <button
                                        onClick={handleLoadMore}
                                        className="inline-flex items-center gap-2 bg-white text-purple-600 border-2 border-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-sm sm:text-base hover:bg-purple-600 hover:text-white transition-all shadow-md hover:shadow-lg"
                                    >
                                        <ChevronDown size={20} />
                                        <span>Load More Results</span>
                                    </button>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-3">
                                        Showing {displayedResults.length} of {selectedFilter === 'all' ? allResults.length : allResults.filter(r => r.type === selectedFilter).length} results
                                    </p>
                                </div>
                            )}
                        </>
                    )}

                    {/* No Results */}
                    {!hasResults && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 sm:p-12 text-center">
                            <Search size={56} className="sm:w-16 sm:h-16 mx-auto mb-6 text-gray-400" />
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                                No results found for "{query}"
                            </h2>
                            <p className="text-sm sm:text-base text-gray-600 mb-6">
                                Try different keywords or browse our categories
                            </p>
                            <button
                                onClick={() => navigate('/')}
                                className="bg-purple-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-purple-700 transition-all text-sm sm:text-base"
                            >
                                Go to Homepage
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom scrollbar hide for filter buttons */}
            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
};

export default SearchResults;
