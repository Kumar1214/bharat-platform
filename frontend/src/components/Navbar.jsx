import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingCart, Heart, User, ChevronDown, Wallet } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext.jsx';
import InstallApp from './InstallApp';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [settings, setSettings] = useState({
        logo: '/bharat-logo.png',
        topBar: {
            enabled: true,
            links: [
                { label: '📍 Gaushala Near Me', url: '/gaushala' },
                { label: '📢 Advertise with Gaugyan', url: '/advertise' }
            ]
        }
    });

    const { user, logout } = useAuth();
    const { getCartTotals } = useCart();
    const { getWishlistCount } = useWishlist();
    const navigate = useNavigate();

    const cartCount = getCartTotals().itemCount;
    const wishlistCount = getWishlistCount();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { settingsService } = await import('../services/api');
                const response = await settingsService.getSettings('header');
                if (response.data && response.data.settings) {
                    setSettings(prev => ({ ...prev, ...response.data.settings }));
                }
            } catch (error) {
                console.error('Error fetching header settings:', error);
            }
        };
        fetchSettings();
    }, []);

    const toggleMenu = () => setIsOpen(!isOpen);

    const handleDropdownEnter = (name) => setActiveDropdown(name);
    const handleDropdownLeave = () => setActiveDropdown(null);

    // Real-time Search Implementation
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showSearchResults, setShowSearchResults] = useState(false);

    useEffect(() => {
        if (searchQuery.trim().length > 2) {
            const debounceTimer = setTimeout(() => {
                performSearch(searchQuery);
            }, 300);
            return () => clearTimeout(debounceTimer);
        } else {
            setSearchResults([]);
            setShowSearchResults(false);
        }
    }, [searchQuery]);

    const performSearch = async (query) => {
        setSearchLoading(true);
        try {
            const { searchService } = await import('../services/api');
            const response = await searchService.globalSearch(query);
            setSearchResults(response.data.results || []);
            setShowSearchResults(true);
        } catch (error) {
            console.error('Search error:', error);
            setSearchResults([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleSearchResultClick = (result) => {
        setShowSearchResults(false);
        setSearchQuery('');
        navigate(result.url);
    };

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            setShowSearchResults(false);
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    const DropdownMenu = ({ items, align = 'left' }) => (
        <div
            className={`absolute top-full mt-0 pt-2 z-50 animate-fade-in min-w-48`}
            style={align === 'right' ? { right: 0 } : { left: 0 }}
        >
            <div className="bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                {items.map((item, index) => (
                    <Link
                        key={index}
                        to={item.url}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                        onClick={() => { setActiveDropdown(null); if (isOpen) toggleMenu(); }}
                    >
                        {item.label}
                    </Link>
                ))}
            </div>
        </div>
    );

    return (
        <>
            {/* Pre-Header */}
            {settings.topBar?.enabled && (
                <div className="bg-[#1F5B6B] text-white text-xs md:text-sm">
                    <div className="container mx-auto px-4 py-2 flex justify-between items-center">
                        <div className="flex gap-2 xs:gap-4">
                            <Link to="/gaushala" className="flex items-center gap-1 hover:text-orange-200 transition-colors">
                                <span>📍</span>
                                <span>Gaushala Near Me</span>
                            </Link>
                        </div>
                        <Link to="/advertise" className="flex items-center gap-1 hover:text-orange-200 transition-colors">
                            <span>📢</span>
                            <span>Advertise with Gaugyan</span>
                        </Link>
                    </div>
                </div>
            )}

            {/* Main Navbar */}
            <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-16 md:h-20">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-3">
                            <img
                                src={settings.logo || "/bharat-logo.png"}
                                alt="Gaugyan Logo"
                                className="h-12 md:h-16 w-auto object-contain"
                            />
                        </Link>

                        {/* Desktop Navigation - Hidden on Mobile */}
                        <div className="hidden lg:flex items-center gap-6 xl:gap-8 h-full">
                            {/* Education Dropdown */}
                            <div
                                className="relative h-full flex items-center"
                                onMouseEnter={() => handleDropdownEnter('education')}
                                onMouseLeave={handleDropdownLeave}
                            >
                                <button className="flex items-center gap-1 text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                    Education <ChevronDown size={16} />
                                </button>
                                {activeDropdown === 'education' && (
                                    <DropdownMenu items={[
                                        { label: 'Courses', url: '/courses' },
                                        { label: 'Exams', url: '/exams' },
                                        { label: 'Quizzes', url: '/quizzes' },
                                        { label: 'Knowledgebase', url: '/knowledgebase' }
                                    ]} />
                                )}
                            </div>

                            {/* Entertainment Dropdown */}
                            <div
                                className="relative h-full flex items-center"
                                onMouseEnter={() => handleDropdownEnter('entertainment')}
                                onMouseLeave={handleDropdownLeave}
                            >
                                <button className="flex items-center gap-1 text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                    Entertainment <ChevronDown size={16} />
                                </button>
                                {activeDropdown === 'entertainment' && (
                                    <DropdownMenu items={[
                                        { label: 'Music', url: '/music' },
                                        { label: 'Podcasts', url: '/podcast' },
                                        { label: 'Meditation', url: '/meditation' }
                                    ]} />
                                )}
                            </div>

                            {/* Astrology Dropdown */}
                            <div
                                className="relative h-full flex items-center"
                                onMouseEnter={() => handleDropdownEnter('astrology')}
                                onMouseLeave={handleDropdownLeave}
                            >
                                <button className="flex items-center gap-1 text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                    Astrology <ChevronDown size={16} />
                                </button>
                                {activeDropdown === 'astrology' && (
                                    <DropdownMenu items={[
                                        { label: 'Daily Panchang', url: '/panchang' },
                                        { label: 'Consult Astrologer', url: '/astrology' },
                                        { label: 'Premium Features', url: '/astrology/premium' }
                                    ]} />
                                )}
                            </div>

                            <Link to="/shop" className="text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                Shop
                            </Link>
                            <Link to="/about" className="text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                About Us
                            </Link>
                            <Link to="/contact" className="text-gray-700 hover:text-orange-600 font-medium transition-colors">
                                Contact Us
                            </Link>
                        </div>

                        {/* Search Bar - Desktop */}
                        <div className="hidden md:block flex-1 max-w-xs lg:max-w-sm mx-4">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search courses, products..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    onKeyDown={handleSearch}
                                    onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
                                    onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
                                    className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm"
                                />
                                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />

                                {/* Search Results Dropdown */}
                                {showSearchResults && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-100 max-h-80 overflow-y-auto z-50">
                                        {searchLoading ? (
                                            <div className="p-4 text-center">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600 mx-auto"></div>
                                            </div>
                                        ) : searchResults.length > 0 ? (
                                            <div>
                                                {searchResults.map((result, index) => (
                                                    <div
                                                        key={index}
                                                        onClick={() => handleSearchResultClick(result)}
                                                        className="p-3 border-b border-gray-50 cursor-pointer hover:bg-orange-50 transition-colors"
                                                    >
                                                        <div className="font-medium text-gray-800 text-sm">{result.title}</div>
                                                        <div className="text-xs text-gray-500 mt-0.5">{result.type} • {result.description}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-4 text-center text-gray-500 text-sm">
                                                No results found for "{searchQuery}"
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Actions - Visible on large screens */}
                        <div className="hidden md:flex items-center gap-3 lg:gap-4">
                            <Link to="/wishlist" className="relative p-2 text-gray-600 hover:text-orange-600 transition-colors">
                                <Heart
                                    size={22}
                                    className={wishlistCount > 0 ? "fill-orange-500" : ""}
                                />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                        {wishlistCount > 9 ? '9+' : wishlistCount}
                                    </span>
                                )}
                            </Link>

                            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-orange-600 transition-colors">
                                <ShoppingCart size={22} />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </Link>

                            {user && (
                                <Link to={user.role === 'admin' ? "/admin/management/wallet" : "/wallet"} className="p-2 text-gray-600 hover:text-orange-600 transition-colors" title={user.role === 'admin' ? "Admin Finance" : "My Wallet"}>
                                    <Wallet size={22} />
                                </Link>
                            )}

                            {/* Profile Dropdown */}
                            <div
                                className="relative"
                                onMouseEnter={() => handleDropdownEnter('profile')}
                                onMouseLeave={handleDropdownLeave}
                            >
                                <button className="flex items-center gap-2 p-1">
                                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                        <User size={18} className="text-gray-600" />
                                    </div>
                                </button>

                                {activeDropdown === 'profile' && (
                                    <div className="absolute top-full right-0 mt-0 pt-2 z-50 min-w-48">
                                        <div className="bg-white rounded-lg shadow-lg border border-gray-100 py-2">
                                            {user ? (
                                                <>
                                                    <div className="px-4 py-2 border-b border-gray-100">
                                                        <div className="font-medium text-gray-800">{user.displayName || 'User'}</div>
                                                        <div className="text-xs text-gray-500">{user.email}</div>
                                                    </div>
                                                    <Link
                                                        to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                                                    >
                                                        {user?.role === 'admin' ? 'Admin Panel' : 'My Dashboard'}
                                                    </Link>
                                                    <Link to={user?.role === 'admin' ? "/admin/management/wallet" : "/wallet"} className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                                                        {user?.role === 'admin' ? "Admin Finance" : "My Wallet"}
                                                    </Link>
                                                    <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                                                        Settings
                                                    </Link>
                                                    <button
                                                        onClick={() => { logout(); window.location.href = '/login'; }}
                                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                                    >
                                                        Logout
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <Link to="/login" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                                                        Login
                                                    </Link>
                                                    <Link to="/signup" className="block px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                                                        Sign Up
                                                    </Link>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile/Tablet Menu Button */}
                        <div className="flex md:hidden items-center gap-3">
                            <Link to="/cart" className="relative p-2 text-gray-600">
                                <ShoppingCart size={22} />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </Link>

                            <button
                                onClick={toggleMenu}
                                className="p-2 text-gray-600"
                            >
                                {isOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {isOpen && (
                    <div className="md:hidden bg-white border-t border-gray-100 absolute w-full left-0 shadow-lg max-h-[calc(100vh-80px)] overflow-y-auto">
                        <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
                            {/* Mobile Search */}
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search courses, products..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    onKeyDown={handleSearch}
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-300 outline-none text-sm"
                                />
                                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>

                            <div className="text-sm font-semibold text-orange-600 pt-2">Education</div>
                            <Link to="/courses" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Courses</Link>
                            <Link to="/exams" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Exams</Link>
                            <Link to="/quizzes" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Quizzes</Link>
                            <Link to="/knowledgebase" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Knowledgebase</Link>

                            <div className="text-sm font-semibold text-orange-600 pt-2">Entertainment</div>
                            <Link to="/music" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Music</Link>
                            <Link to="/podcast" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Podcasts</Link>
                            <Link to="/meditation" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Meditation</Link>

                            <div className="text-sm font-semibold text-orange-600 pt-2">Astrology</div>
                            <Link to="/panchang" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Daily Panchang</Link>
                            <Link to="/astrology" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Consult Astrologer</Link>
                            <Link to="/astrology/premium" onClick={toggleMenu} className="pl-4 py-2 text-gray-700">Premium Features</Link>

                            <Link to="/shop" onClick={toggleMenu} className="py-2 text-gray-700 font-medium">Shop</Link>
                            <Link to="/about" onClick={toggleMenu} className="py-2 text-gray-700 font-medium">About Us</Link>
                            <Link to="/contact" onClick={toggleMenu} className="py-2 text-gray-700 font-medium">Contact Us</Link>

                            <hr className="border-gray-100 my-2" />

                            {user ? (
                                <>
                                    <Link to="/dashboard" onClick={toggleMenu} className="py-2 text-gray-700 font-medium flex items-center gap-2">
                                        <User size={18} /> My Dashboard
                                    </Link>
                                    <Link to={user?.role === 'admin' ? "/admin/management/wallet" : "/wallet"} onClick={toggleMenu} className="py-2 text-gray-700 flex items-center gap-2">
                                        <Wallet size={18} /> {user?.role === 'admin' ? "ADMIN FINANCE" : "My Wallet"}
                                    </Link>
                                    <button
                                        onClick={() => { logout(); window.location.href = '/login'; }}
                                        className="py-2 text-red-600 text-left"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={toggleMenu} className="py-2 text-orange-600 font-medium">
                                        Login / Register
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </>
    );
};

export default Navbar;
