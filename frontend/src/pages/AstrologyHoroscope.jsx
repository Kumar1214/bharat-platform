import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Heart, Briefcase, Activity, DollarSign, ChevronRight, Loader } from 'lucide-react';
import api from '../services/api';

const AstrologyHoroscope = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [selectedSign, setSelectedSign] = useState('');
    const [horoscope, setHoroscope] = useState(null);

    const zodiacSigns = [
        { name: 'Aries', icon: '♈', dates: 'Mar 21 - Apr 19' },
        { name: 'Taurus', icon: '♉', dates: 'Apr 20 - May 20' },
        { name: 'Gemini', icon: '♊', dates: 'May 21 - Jun 20' },
        { name: 'Cancer', icon: '♋', dates: 'Jun 21 - Jul 22' },
        { name: 'Leo', icon: '♌', dates: 'Jul 23 - Aug 22' },
        { name: 'Virgo', icon: '♍', dates: 'Aug 23 - Sep 22' },
        { name: 'Libra', icon: '♎', dates: 'Sep 23 - Oct 22' },
        { name: 'Scorpio', icon: '♏', dates: 'Oct 23 - Nov 21' },
        { name: 'Sagittarius', icon: '♐', dates: 'Nov 22 - Dec 21' },
        { name: 'Capricorn', icon: '♑', dates: 'Dec 22 - Jan 19' },
        { name: 'Aquarius', icon: '♒', dates: 'Jan 20 - Feb 18' },
        { name: 'Pisces', icon: '♓', dates: 'Feb 19 - Mar 20' }
    ];

    const handleSelectSign = async (sign) => {
        setSelectedSign(sign);
        setLoading(true);
        try {
            // Mock data for now - replace with actual API call
            const mockHoroscope = {
                sign: sign,
                date: new Date().toLocaleDateString(),
                love: 'Great day for romance! Your charm is at its peak.',
                career: 'Focus on teamwork. Collaboration brings success.',
                health: 'Stay hydrated and take short breaks.',
                finance: 'Good time for investments. Be cautious with spending.',
                luckyNumber: Math.floor(Math.random() * 100),
                luckyColor: ['Red', 'Blue', 'Green', 'Yellow', 'Purple'][Math.floor(Math.random() * 5)]
            };
            setTimeout(() => {
                setHoroscope(mockHoroscope);
                setLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Failed to fetch horoscope:', error);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-indigo-50 to-purple-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-8 sm:mb-12">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 rounded-full mb-4">
                            <Moon size={18} />
                            <span className="font-semibold text-sm sm:text-base">Daily Horoscope</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 sm:mb-4">
                            Your Daily Predictions
                        </h1>
                        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
                            Get personalized daily horoscope based on your zodiac sign
                        </p>
                    </div>

                    {!horoscope ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {zodiacSigns.map((sign) => (
                                <button
                                    key={sign.name}
                                    onClick={() => handleSelectSign(sign.name)}
                                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 text-center group"
                                >
                                    <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{sign.icon}</div>
                                    <h3 className="font-bold text-gray-800 mb-1">{sign.name}</h3>
                                    <p className="text-xs text-gray-500">{sign.dates}</p>
                                </button>
                            ))}
                        </div>
                    ) : loading ? (
                        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                            <Loader className="animate-spin mx-auto mb-4 text-purple-600" size={48} />
                            <p className="text-gray-600">Loading your horoscope...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800">{horoscope.sign} - {horoscope.date}</h2>
                                    <button
                                        onClick={() => setHoroscope(null)}
                                        className="text-purple-600 hover:text-purple-700 font-semibold"
                                    >
                                        Change Sign
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-gradient-to-br from-red-50 to-pink-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Heart className="text-red-500" size={24} />
                                            <h3 className="font-bold text-gray-800">Love & Relationships</h3>
                                        </div>
                                        <p className="text-gray-700">{horoscope.love}</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Briefcase className="text-blue-500" size={24} />
                                            <h3 className="font-bold text-gray-800">Career & Work</h3>
                                        </div>
                                        <p className="text-gray-700">{horoscope.career}</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Activity className="text-green-500" size={24} />
                                            <h3 className="font-bold text-gray-800">Health & Wellness</h3>
                                        </div>
                                        <p className="text-gray-700">{horoscope.health}</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-3">
                                            <DollarSign className="text-yellow-600" size={24} />
                                            <h3 className="font-bold text-gray-800">Finance & Money</h3>
                                        </div>
                                        <p className="text-gray-700">{horoscope.finance}</p>
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-2 gap-4">
                                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                                        <p className="text-sm text-gray-600 mb-1">Lucky Number</p>
                                        <p className="text-2xl font-bold text-purple-600">{horoscope.luckyNumber}</p>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                                        <p className="text-sm text-gray-600 mb-1">Lucky Color</p>
                                        <p className="text-2xl font-bold text-purple-600">{horoscope.luckyColor}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => navigate('/astrology/premium')}
                            className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 font-semibold"
                        >
                            <ChevronRight size={18} className="rotate-180" />
                            Back to Astrology Features
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyHoroscope;
