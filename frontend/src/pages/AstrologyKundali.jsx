import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import {
    Star, Calendar, Clock, MapPin, Download, Share2,
    Sun, Moon, TrendingUp, Sparkles, ChevronRight, Loader
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AstrologyKundali = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [kundaliData, setKundaliData] = useState(null);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        dateOfBirth: '',
        timeOfBirth: '',
        placeOfBirth: '',
        gender: 'male'
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const fetchCoordinates = async (place) => {
        try {
            const apiKey = window.__DYNAMIC_KEYS__?.googleMaps?.apiKey || "";
            if (!apiKey) {
                console.error("Google Maps API key is missing");
                // Fallback for demo/testing if API key is missing
                toast.error("Google Maps API Key missing. Using default (New Delhi) coordinates.");
                return { lat: 28.6139, lng: 77.2090 };
            }

            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(place)}&key=${apiKey}`
            );
            const data = await response.json();

            if (data.status === 'OK' && data.results?.[0]?.geometry?.location) {
                return data.results[0].geometry.location;
            } else {
                throw new Error(data.status || "Geocoding failed");
            }
        } catch (error) {
            console.error("Geocoding Error:", error);
            // Fallback for demo/testing if API fails
            toast.error("Could not find location coordinates. Using default (New Delhi).");
            return { lat: 28.6139, lng: 77.2090 };
        }
    };

    const handleGenerateKundali = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            // Geocode the place name
            const coords = await fetchCoordinates(formData.placeOfBirth);

            const payload = {
                ...formData,
                latitude: coords.lat,
                longitude: coords.lng,
                timezone: 'Asia/Kolkata' // Default based on target audience
            };

            const response = await api.post('/astrology/kundali/generate', payload);
            setKundaliData(response.data.data);
        } catch (error) {
            console.error('Failed to generate kundali:', error);
            toast.error('Failed to generate kundali. ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8 sm:mb-12">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 sm:px-6 py-2 rounded-full mb-4">
                            <Star size={18} />
                            <span className="font-semibold text-sm sm:text-base">Personalized Kundali</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3 sm:mb-4">
                            Generate Your Birth Chart
                        </h1>
                        <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
                            Get detailed insights into your planetary positions, houses, and astrological aspects
                        </p>
                    </div>

                    {!kundaliData ? (
                        /* Birth Details Form */
                        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-6 sm:p-8 md:p-10">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Enter Birth Details</h2>
                            <form onSubmit={handleGenerateKundali} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="Enter your full name"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Calendar size={16} className="inline mr-1" />
                                            Date of Birth
                                        </label>
                                        <input
                                            type="date"
                                            name="dateOfBirth"
                                            value={formData.dateOfBirth}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Clock size={16} className="inline mr-1" />
                                            Time of Birth
                                        </label>
                                        <input
                                            type="time"
                                            name="timeOfBirth"
                                            value={formData.timeOfBirth}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <MapPin size={16} className="inline mr-1" />
                                        Place of Birth
                                    </label>
                                    <input
                                        type="text"
                                        name="placeOfBirth"
                                        value={formData.placeOfBirth}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="City, State, Country"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Gender
                                    </label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="male"
                                                checked={formData.gender === 'male'}
                                                onChange={handleInputChange}
                                                className="mr-2"
                                            />
                                            Male
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="female"
                                                checked={formData.gender === 'female'}
                                                onChange={handleInputChange}
                                                className="mr-2"
                                            />
                                            Female
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="other"
                                                checked={formData.gender === 'other'}
                                                onChange={handleInputChange}
                                                className="mr-2"
                                            />
                                            Other
                                        </label>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader className="animate-spin" size={20} />
                                            Generating Kundali...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={20} />
                                            Generate Free Kundali
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    ) : (
                        /* Kundali Results */
                        <div className="space-y-6">
                            {/* Basic Info */}
                            <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800">Your Kundali</h2>
                                    <div className="flex gap-3">
                                        <button className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200">
                                            <Download size={20} />
                                        </button>
                                        <button className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200">
                                            <Share2 size={20} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Sun className="text-orange-500" size={24} />
                                            <span className="text-gray-600 font-medium">Sun Sign</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-800">{kundaliData.sunSign || 'Calculating...'}</p>
                                    </div>
                                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Moon className="text-blue-500" size={24} />
                                            <span className="text-gray-600 font-medium">Moon Sign</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-800">{kundaliData.moonSign || 'Calculating...'}</p>
                                    </div>
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                                        <div className="flex items-center gap-3 mb-2">
                                            <TrendingUp className="text-green-500" size={24} />
                                            <span className="text-gray-600 font-medium">Ascendant</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-800">{kundaliData.ascendant || 'Calculating...'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Chart Placeholder */}
                            <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8">
                                <h3 className="text-xl font-bold text-gray-800 mb-4">Birth Chart</h3>
                                <div className="aspect-square bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl flex items-center justify-center">
                                    <p className="text-gray-500">Chart visualization coming soon</p>
                                </div>
                            </div>

                            <button
                                onClick={() => setKundaliData(null)}
                                className="w-full bg-white border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-purple-50 transition-all"
                            >
                                Generate Another Kundali
                            </button>
                        </div>
                    )}

                    {/* Back to Features */}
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

export default AstrologyKundali;
