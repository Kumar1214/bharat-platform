import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useWishlist } from '../context/WishlistContext';
import CMSSections from '../components/CMSSections';
import ProductSlider from '../components/ProductSlider';
import ProductCard from '../components/Shop/ProductCard';

import {
    Package, Search, Filter, Star, X
} from 'lucide-react';
import { contentService } from '../services/api';

// Categories will be fetched dynamically from systemic API or marketplace constants
const DEFAULT_CATEGORIES = [
    { id: 'cat1', name: 'Puja Items', icon: '🕉️' },
    { id: 'cat2', name: 'Ayurvedic Products', icon: '🌿' },
    { id: 'cat3', name: 'Organic Food', icon: '🌾' },
    { id: 'cat4', name: 'Cow Products', icon: '🐄' },
    { id: 'cat5', name: 'Books', icon: '📚' },
    { id: 'cat6', name: 'Handicrafts', icon: '🎨' },
    { id: 'cat7', name: 'Clothing', icon: '👕' }
];

// Helper component to render product grid content
const ProductGridContent = ({ loading, products, getImageUrl, isInWishlist, handleToggleWishlist, handleAddToCart, navigate, formatPrice, pageCount, pageParam, handlePageChange }) => {
    if (loading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {[...Array(8)].map((_, idx) => (
                    <div key={idx} style={{ height: '350px', backgroundColor: '#E5E7EB', borderRadius: '8px' }} className="animate-pulse"></div>
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg">
                <Package size={48} className="text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900">No products found</h3>
                <p className="text-gray-500">Try changing filters or search terms</p>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={{ ...product, displayImage: getImageUrl(product.images?.[0]) }}
                        isInWishlist={isInWishlist(product.id)}
                        onToggleWishlist={handleToggleWishlist}
                        onAddToCart={handleAddToCart}
                        onNavigate={id => navigate(`/product/${id}`)}
                        formatPrice={formatPrice}
                    />
                ))}
            </div>

            {/* Pagination */}
            {pageCount > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                    <button disabled={pageParam === 1} onClick={() => handlePageChange(pageParam - 1)} className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50">Previous</button>
                    <span className="px-4 py-2 bg-primary text-white rounded">{pageParam}</span>
                    <button disabled={pageParam === pageCount} onClick={() => handlePageChange(pageParam + 1)} className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50">Next</button>
                </div>
            )}
        </>
    );
};

ProductGridContent.propTypes = {
    loading: PropTypes.bool.isRequired,
    products: PropTypes.array.isRequired,
    getImageUrl: PropTypes.func.isRequired,
    isInWishlist: PropTypes.func.isRequired,
    handleToggleWishlist: PropTypes.func.isRequired,
    handleAddToCart: PropTypes.func.isRequired,
    navigate: PropTypes.func.isRequired,
    formatPrice: PropTypes.func.isRequired,
    pageCount: PropTypes.number.isRequired,
    pageParam: PropTypes.number.isRequired,
    handlePageChange: PropTypes.func.isRequired
};

const Shop = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { addToCart } = useCart();
    const { formatPrice } = useCurrency();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [loading, setLoading] = useState(true);
    const [totalProducts, setTotalProducts] = useState(0);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const [pageCount, setPageCount] = useState(1);

    // Params from URL
    const categoryParam = searchParams.get('category') || 'all';
    const searchParam = searchParams.get('search') || '';
    const pageParam = parseInt(searchParams.get('page') || '1');
    const sortParam = searchParams.get('sort') || 'newest';
    const minPriceParam = searchParams.get('minPrice') || '';
    const maxPriceParam = searchParams.get('maxPrice') || '';
    const ratingParam = searchParams.get('rating') || '';

    const [sortBy, setSortBy] = useState(sortParam);
    const [searchQuery, setSearchQuery] = useState(searchParam);
    const [priceRange, setPriceRange] = useState({ min: Number(minPriceParam) || 0, max: Number(maxPriceParam) || 10000 });
    const [activeRating, setActiveRating] = useState(ratingParam);

    // Fetch Categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                // Try fetching from the marketplace categories endpoint
                const response = await contentService.getMarketplaceCategories();
                if (response.data.success && response.data.data.length > 0) {
                    setCategories(response.data.data.map((c, i) => ({
                        id: c.id || `db-${i}`,
                        name: c.name,
                        icon: '📦' // Default icon for DB categories
                    })));
                }
            } catch (error) {
                console.warn("Could not fetch categories, using defaults", error);
            }
        };
        fetchCategories();
    }, []);

    // Fetch Products
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = {
                    page: pageParam,
                    limit: 12,
                    sort: sortBy,
                    ...(categoryParam !== 'all' && { category: categoryParam }),
                    ...(searchParam && { search: searchParam }),
                    ...(Number(priceRange.min) > 0 && { minPrice: priceRange.min }),
                    ...(Number(priceRange.max) < 10000 && { maxPrice: priceRange.max }),
                    ...(activeRating && { rating: activeRating })
                };

                Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);

                const response = await contentService.getProducts(params);
                if (response.data.success) {
                    const fetchedProducts = response.data.data;
                    const safeProducts = Array.isArray(fetchedProducts) ? fetchedProducts.map(p => ({
                        ...p,
                        images: (() => {
                            try {
                                return typeof p.images === 'string' ? JSON.parse(p.images) : (p.images || []);
                            } catch {
                                return [];
                            }
                        })()
                    })) : [];
                    setProducts(safeProducts);
                    setTotalProducts(response.data.total || 0);
                    setPageCount(response.data.totalPages || 1);
                }
            } catch (error) {
                console.error("Error fetching products:", error);
                setProducts([
                    { id: 'dummy-p1', name: 'Premium Incense Sticks (Demo)', category: 'Puja Items', price: 299, originalPrice: 399, rating: 4.8, images: ['https://images.unsplash.com/photo-1603956488746-1216dbee9874?auto=format&fit=crop&q=80&w=400'], stock: 100 },
                    { id: 'dummy-p2', name: 'Organic Cow Ghee (Demo)', category: 'Organic', price: 1200, originalPrice: 1500, rating: 5, images: ['https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&q=80&w=400'], stock: 50 },
                ]);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(timer);

    }, [categoryParam, searchParam, pageParam, sortBy, priceRange, activeRating]);

    const updateParams = (updates) => {
        const current = Object.fromEntries([...searchParams]);
        Object.keys(updates).forEach(key => {
            if (updates[key] !== null && updates[key] !== undefined && updates[key] !== '') {
                current[key] = updates[key];
            } else {
                delete current[key];
            }
        });
        if (updates.category || updates.search) current.page = '1';
        setSearchParams(current);
    };

    const handleCategoryChange = (cat) => {
        updateParams({ category: cat === 'all' ? null : cat });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        updateParams({ search: searchQuery });
    };

    const handleSortChange = (e) => {
        const val = e.target.value;
        setSortBy(val);
        updateParams({ sort: val });
    };

    const handlePriceChange = (e) => {
        const { name, value } = e.target;
        setPriceRange(prev => ({ ...prev, [name]: Number(value) }));
    };

    const handleRatingChange = (rating) => {
        const newVal = activeRating === rating.toString() ? null : rating.toString();
        setActiveRating(newVal);
        updateParams({ rating: newVal });
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pageCount) {
            updateParams({ page: newPage.toString() });
            window.scrollTo(0, 0);
        }
    };

    const handleAddToCart = (e, product) => {
        e.stopPropagation();
        addToCart(product);
    };

    const handleToggleWishlist = (e, product) => {
        e.stopPropagation();
        toggleWishlist(product);
    };

    const sliderProducts = products.slice(0, 8);

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/300';
        let path = imagePath;
        if (typeof imagePath === 'string' && imagePath.startsWith('[')) {
            try {
                const parsed = JSON.parse(imagePath);
                path = parsed[0] || path;
            } catch { }
        }
        if (path.startsWith('http')) return path;
        const apiBase = import.meta.env.VITE_API_URL || 'https://api.bharatworld.org';
        return `${apiBase}${path}`;
    };

    return (
        <div style={{ backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
            <CMSSections slug="shop" fallbackPlacement="shop" />

            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>

                    {/* Mobile Filter Toggle Button */}
                    <button
                        className="lg:hidden mb-4"
                        onClick={() => setShowMobileFilters(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', border: '1px solid #E5E7EB', backgroundColor: 'white', borderRadius: '8px', cursor: 'pointer', width: 'fit-content' }}
                    >
                        <Filter size={18} /> Show Filters
                    </button>
                {categoryParam === 'all' && !searchParam && (
                    <ProductSlider products={sliderProducts} title="Featured Collections" />
                )}

                <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', position: 'relative' }}>
                    {showMobileFilters && (
                        <button
                            className="lg:hidden"
                            onClick={() => setShowMobileFilters(false)}
                            aria-label="Close filters"
                            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 40, border: 'none', cursor: 'pointer', padding: 0 }}
                        />
                    )}

                    <aside
                        className={`shop-sidebar ${showMobileFilters ? 'mobile-visible' : ''}`}
                        style={{
                            width: '260px',
                            flexShrink: 0,
                            backgroundColor: 'white',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                            height: 'fit-content',
                        }}
                    >
                        <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                Filters
                                <button className="lg:hidden" onClick={() => setShowMobileFilters(false)} style={{ background: 'none', border: 'none' }}><X size={20} /></button>
                                <Filter size={18} className="hidden lg:block text-gray-400" />
                            </h3>
                            <button onClick={() => {
                                updateParams({ category: null, minPrice: null, maxPrice: null, search: null, rating: null, page: '1' });
                                setPriceRange({ min: 0, max: 10000 });
                                setActiveRating(null);
                            }} style={{ fontSize: '0.85rem', color: '#1F5B6B', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>CLEAR ALL</button>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1rem', color: '#4B5563' }}>Categories</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
                                    <input type="radio" name="category" checked={categoryParam === 'all'} onChange={() => handleCategoryChange('all')} style={{ accentColor: '#1F5B6B' }} />
                                    All Products
                                </label>
                                {categories.map(cat => (
                                    <label key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.95rem' }}>
                                        <input type="radio" name="category" checked={categoryParam === cat.name} onChange={() => handleCategoryChange(cat.name)} style={{ accentColor: '#1F5B6B' }} />
                                        {cat.name}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1rem', color: '#4B5563' }}>Price Range</h4>
                            <div className="flex flex-col gap-4">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>{formatPrice(priceRange.min)}</span>
                                    <span>{formatPrice(priceRange.max)}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0" max="10000" step="100"
                                    name="max"
                                    value={priceRange.max}
                                    onChange={handlePriceChange}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-700"
                                />
                                <div className="flex gap-2">
                                    <input type="number" name="min" value={priceRange.min} onChange={handlePriceChange} className="w-full text-xs border rounded p-1" placeholder="Min" />
                                    <span className="text-gray-400">-</span>
                                    <input type="number" name="max" value={priceRange.max} onChange={handlePriceChange} className="w-full text-xs border rounded p-1" placeholder="Max" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1rem', color: '#4B5563' }}>Customer Ratings</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {[4, 3, 2, 1].map(star => (
                                    <label key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                                        <input type="checkbox" checked={activeRating === star.toString()} onChange={() => handleRatingChange(star)} style={{ accentColor: '#1F5B6B' }} />
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            {star} <Star size={14} fill="#F97316" color="#F97316" style={{ margin: '0 2px' }} /> & above
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    <div style={{ flex: 1 }}>
                        <div className="lg:hidden" style={{ overflowX: 'auto', paddingBottom: '1rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
                            {categories.map(cat => (
                                <button key={cat.id} onClick={() => handleCategoryChange(cat.name)} style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem', borderRadius: '20px', border: categoryParam === cat.name ? '1px solid #1F5B6B' : '1px solid #E5E7EB', color: categoryParam === cat.name ? '#1F5B6B' : '#374151', backgroundColor: categoryParam === cat.name ? '#F0F9FB' : 'white', fontSize: '0.85rem' }}>
                                    {cat.name}
                                </button>
                            ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', backgroundColor: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', flexWrap: 'wrap', gap: '1rem' }}>
                            <form onSubmit={handleSearch} style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ width: '100%', padding: '0.5rem 2.5rem 0.5rem 1rem', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '0.9rem' }}
                                />
                                <button type="submit" style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                    <Search size={16} className="text-gray-400" />
                                </button>
                            </form>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontWeight: 600, color: '#1F2937', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{totalProducts} Items</span>
                                <select value={sortBy} onChange={handleSortChange} style={{ border: '1px solid #E5E7EB', borderRadius: '6px', padding: '0.4rem', fontSize: '0.9rem', color: '#374151', cursor: 'pointer' }}>
                                    <option value="popularity">Popularity</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="newest">Newest First</option>
                                </select>
                            </div>
                        </div>

                        <ProductGridContent
                            loading={loading}
                            products={products}
                            getImageUrl={getImageUrl}
                            isInWishlist={isInWishlist}
                            handleToggleWishlist={handleToggleWishlist}
                            handleAddToCart={handleAddToCart}
                            navigate={navigate}
                            formatPrice={formatPrice}
                            pageCount={pageCount}
                            pageParam={pageParam}
                            handlePageChange={handlePageChange}
                        />
                    </div>
                </div>

                <style>{`
                    @media (max-width: 1023px) {
                        .shop-sidebar {
                            position: fixed; top: 0; left: 0; height: 100vh !important; z-index: 50;
                            transform: translateX(-100%); transition: transform 0.3s ease-in-out;
                            overflow-y: auto; width: 280px !important; border-radius: 0 !important;
                        }
                        .shop-sidebar.mobile-visible { transform: translateX(0); }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default Shop;
