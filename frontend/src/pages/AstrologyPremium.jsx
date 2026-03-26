import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import {
    Star, Moon, Sun, Sparkles, Calendar, MapPin, Clock,
    Heart, TrendingUp, Shield, Zap, BookOpen, Users,
    ChevronRight, Check, AlertCircle, Info, Download
} from 'lucide-react';
import api from '../services/api';
import BannerSlider from '../components/BannerSlider';

const AstrologyPremium = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [savedKundalis, setSavedKundalis] = useState([]);

    // Premium Report States
    const [activePremiumTab, setActivePremiumTab] = useState('doshas');
    const [doshaReport, setDoshaReport] = useState(null);
    const [matchingResult, setMatchingResult] = useState(null);
    const [gemstoneData, setGemstoneData] = useState(null);

    useEffect(() => {
        if (user) {
            fetchUserAstrologyProfile();
            fetchSavedKundalis();
            fetchPremiumData();
        }
    }, [user]);

    const fetchUserAstrologyProfile = async () => {
        try {
            const response = await api.get('/astrology/profile/me');
            setUserProfile(response.data.data);
        } catch (error) {
            console.error('Failed to fetch astrology profile:', error);
        }
    };

    const fetchSavedKundalis = async () => {
        try {
            const response = await api.get('/astrology/kundali/my');
            setSavedKundalis(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch kundalis:', error);
        }
    };

    const fetchPremiumData = async () => {
        if (!userProfile?.dateOfBirth) return;
        setLoading(true);
        try {
            // Fetch Doshas and Gemstones together
            const response = await api.post('/astrology/kundali/doshas', {
                dateOfBirth: userProfile.dateOfBirth,
                timeOfBirth: userProfile.timeOfBirth,
                latitude: userProfile.latitude,
                longitude: userProfile.longitude,
                timezone: userProfile.timezone
            });
            if (response.data.success) {
                setDoshaReport(response.data.data.doshas);
                setGemstoneData(response.data.data.gemstones);
            }
        } catch (error) {
            console.error('Failed to fetch premium astrology data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Free features with routes to individual pages
    const freeFeatures = [
        {
            icon: Star,
            title: 'Personalized Kundali',
            description: 'Generate detailed birth charts with planetary positions, houses, and aspects',
            color: 'from-purple-500 to-pink-500',
            features: ['Rashi Chart', 'Navamsa Chart', 'D9 Chart', 'Divisional Charts'],
            route: '/astrology/kundali'
        },
        {
            icon: Moon,
            title: 'Daily Horoscope',
            description: 'Get personalized daily predictions based on your moon sign and ascendant',
            color: 'from-blue-500 to-cyan-500',
            features: ['Love & Relationships', 'Career & Finance', 'Health & Wellness', 'Lucky Numbers'],
            route: '/astrology/horoscope'
        },
        {
            icon: Heart,
            title: 'Compatibility Analysis',
            description: 'Match-making and relationship compatibility based on Vedic astrology',
            color: 'from-red-500 to-pink-500',
            features: ['Gun Milan', 'Manglik Dosha', 'Nadi Dosha', 'Compatibility Score'],
            route: '/astrology/compatibility'
        },
        {
            icon: TrendingUp,
            title: 'Dasha Predictions',
            description: 'Understand your planetary periods and their effects on your life',
            color: 'from-green-500 to-emerald-500',
            features: ['Vimshottari Dasha', 'Antardasha', 'Pratyantar Dasha', 'Timeline View'],
            route: '/astrology/dasha'
        },
        {
            icon: Shield,
            title: 'Remedies & Solutions',
            description: 'Personalized remedies for doshas and planetary afflictions',
            color: 'from-orange-500 to-yellow-500',
            features: ['Gemstone Recommendations', 'Mantras', 'Puja Suggestions', 'Charity Guidance'],
            route: '/astrology/remedies'
        },
        {
            icon: Sparkles,
            title: 'Muhurat Selection',
            description: 'Find auspicious timings for important life events',
            color: 'from-indigo-500 to-purple-500',
            features: ['Marriage Muhurat', 'Business Launch', 'Griha Pravesh', 'Vehicle Purchase'],
            route: '/astrology/muhurat'
        }
    ];

    const handleGenerateKundali = () => {
        navigate('/kundali/generate');
    };

    const handleViewKundali = (id) => {
        navigate(`/kundali/${id}`);
    };

    const handleFeatureClick = (route) => {
        navigate(route);
    };

    return (
        <div className="bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 min-h-screen">
            <BannerSlider placement="astrology" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white px-6 py-2 rounded-full mb-4 shadow-lg animate-pulse">
                        <Zap size={18} />
                        <span className="font-bold">GAUGYAN PREMIUM ASTROLOGY</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4 tracking-tight">
                        Expert Insights, <span className="text-amber-600">Ancient Wisdom.</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                        Your personalized premium dashboard for deep Vedic analysis, Dosha detection, and remedial solutions.
                    </p>
                </div>

                {/* Premium Dashboard Container */}
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-amber-100 mb-16">
                    <div className="flex border-b border-gray-100 bg-gray-50/50">
                        {['doshas', 'matchmaking', 'remedies'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActivePremiumTab(tab)}
                                className={`flex-1 py-4 font-bold text-sm uppercase tracking-wider transition-all ${
                                    activePremiumTab === tab 
                                    ? 'bg-white text-amber-600 border-b-2 border-amber-600' 
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="p-8">
                        {activePremiumTab === 'doshas' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Manglik Dosha */}
                                    <div className={`p-6 rounded-2xl border-2 ${doshaReport?.manglik?.isManglik ? 'border-red-100 bg-red-50/30' : 'border-green-100 bg-green-50/30'}`}>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className={`p-3 rounded-xl ${doshaReport?.manglik?.isManglik ? 'bg-red-500' : 'bg-green-500'} text-white`}>
                                                <AlertCircle size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-800">Manglik Dosha</h3>
                                                <p className={`font-bold ${doshaReport?.manglik?.isManglik ? 'text-red-600' : 'text-green-600'}`}>
                                                    {doshaReport?.manglik?.isManglik ? `Severity: ${doshaReport.manglik.percentage}%` : 'No Manglik Dosha detected'}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                                            {doshaReport?.manglik?.isManglik 
                                                ? "Manglik Dosha occurs when Mars is placed in specific houses in your chart, potentially affecting marital harmony."
                                                : "Mars is favorably placed in your chart, indicating a lack of Manglik affliction."}
                                        </p>
                                        <button className="text-amber-600 font-bold flex items-center gap-2 hover:gap-3 transition-all text-sm">
                                            VIEW REMEDIES <ChevronRight size={16} />
                                        </button>
                                    </div>

                                    {/* Sade Sati */}
                                    <div className="p-6 rounded-2xl border-2 border-blue-100 bg-blue-50/30">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="p-3 rounded-xl bg-blue-600 text-white">
                                                <Moon size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-800">Shani Sade Sati</h3>
                                                <p className="font-bold text-blue-600">
                                                    Status: {doshaReport?.sadeSati?.isUnderSadeSati ? 'Active Phase' : 'Inactive'}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                                            Analysis of Saturn's transit over the natal Moon. Current phase: {doshaReport?.sadeSati?.description || 'No transition currently detected.'}
                                        </p>
                                        <button className="text-amber-600 font-bold flex items-center gap-2 hover:gap-3 transition-all text-sm">
                                            SHANI REPORT <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activePremiumTab === 'remedies' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                                <h3 className="text-2xl font-black text-gray-800 flex items-center gap-3">
                                    <Sparkles className="text-amber-500" /> Auspicious Recommendations
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {gemstoneData?.map((gem, idx) => (
                                        <div key={idx} className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl shadow-sm border border-gray-100 relative group overflow-hidden text-left">
                                            <div className="absolute top-0 right-0 p-4 bg-amber-500 text-white rounded-bl-2xl font-black text-xs">
                                                {gem.type.toUpperCase()}
                                            </div>
                                            <h4 className="text-xl font-black text-gray-800 mb-1">{gem.name}</h4>
                                            <p className="text-amber-600 font-bold text-sm mb-4">Planet: {gem.planet}</p>
                                            <div className="space-y-3 mb-6">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Check size={14} className="text-green-500" /> Weight: {gem.weight}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Check size={14} className="text-green-500" /> Finger: {gem.finger}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Check size={14} className="text-green-500" /> Metal: {gem.metal}
                                                </div>
                                            </div>
                                            <button className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-amber-600 transition-colors">
                                                BUY CERTIFIED
                                            </button>
                                        </div>
                                    ))}
                                    {(!gemstoneData || gemstoneData.length === 0) && (
                                        <div className="col-span-full py-12 text-center text-gray-400 font-medium">
                                            Please complete your astrology profile to see recommendations.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activePremiumTab === 'matchmaking' && (
                            <div className="text-center py-12 animate-in fade-in slide-in-from-bottom-4">
                                <Heart size={48} className="mx-auto text-pink-500 mb-4" />
                                <h3 className="text-2xl font-black text-gray-800 mb-2">Gun Milan & Compatibility</h3>
                                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                                    Compare charts between partners to find deep compatibility based on Ashtakoot Vedic methods.
                                </p>
                                <button 
                                    onClick={() => navigate('/astrology/compatibility')}
                                    className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-sm hover:bg-amber-600 transition-all shadow-lg"
                                >
                                    START MATCHMAKING
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Free Features Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {freeFeatures.map((feature, index) => (
                        <div key={index} 
                             onClick={() => navigate(feature.route)}
                             className="bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-gray-50 text-left">
                            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                                <feature.icon className="text-white" size={32} />
                            </div>
                            <h3 className="text-2xl font-black text-gray-800 mb-2">{feature.title}</h3>
                            <p className="text-gray-500 mb-6 line-clamp-2">{feature.description}</p>
                            <div className="flex items-center gap-2 text-amber-600 font-black text-sm group-hover:gap-4 transition-all">
                                EXPLORE <ChevronRight size={18} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Promotional Section */}
                <div className="bg-gray-900 rounded-[3rem] p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
                    
                    <Sparkles className="mx-auto mb-8 text-amber-400" size={64} />
                    <h2 className="text-3xl md:text-5xl font-black mb-6 max-w-4xl mx-auto">
                        Personalized Consultations with Vedic Masters
                    </h2>
                    <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
                        Unlock deeper clarity with one-on-one sessions from our panel of verified expert astrologers.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <button className="px-10 py-5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-lg transition-all shadow-xl hover:shadow-amber-500/20">
                            TALK TO ASTROLOGER
                        </button>
                        <button className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-lg border border-white/10 transition-all backdrop-blur-sm">
                            VIEW EXPERT PANEL
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyPremium;
