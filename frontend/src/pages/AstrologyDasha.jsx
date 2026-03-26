import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Calendar, ChevronRight, Loader, AlertCircle } from 'lucide-react';

const AstrologyDasha = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        dateOfBirth: '',
        timeOfBirth: '',
        placeOfBirth: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Mock Dasha calculation - Replace with actual API call
        setTimeout(() => {
            setResult({
                currentDasha: {
                    planet: 'Venus',
                    startDate: '2024-03-15',
                    endDate: '2044-03-15',
                    duration: '20 years'
                },
                currentAntardasha: {
                    planet: 'Mercury',
                    startDate: '2025-11-15',
                    endDate: '2028-09-15',
                    duration: '2 years 10 months'
                },
                upcomingDashas: [
                    { planet: 'Sun', startDate: '2044-03-15', duration: '6 years' },
                    { planet: 'Moon', startDate: '2050-03-15', duration: '10 years' },
                    { planet: 'Mars', startDate: '2060-03-15', duration: '7 years' }
                ],
                predictions: {
                    current: 'Venus Mahadasha brings prosperity, creativity, and harmonious relationships. Focus on artistic pursuits and financial growth.',
                    upcoming: 'Mercury Antardasha enhances communication skills and intellectual abilities. Good time for education and business.'
                }
            });
            setLoading(false);
        }, 1500);
    };

    const planetColors = {
        'Sun': 'from-orange-500 to-red-500',
        'Moon': 'from-blue-400 to-indigo-400',
        'Mars': 'from-red-600 to-orange-600',
        'Mercury': 'from-green-500 to-emerald-500',
        'Jupiter': 'from-yellow-500 to-orange-500',
        'Venus': 'from-pink-500 to-purple-500',
        'Saturn': 'from-gray-600 to-slate-700',
        'Rahu': 'from-purple-600 to-indigo-700',
        'Ketu': 'from-gray-500 to-purple-600'
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 via-emerald-50 to-teal-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-full mb-4">
                            <TrendingUp size={18} />
                            <span className="font-semibold">Dasha Predictions</span>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                            Planetary Periods (Vimshottari Dasha)
                        </h1>
                        <p className="text-lg text-gray-600">Understand your current and upcoming planetary periods</p>
                    </div>

                    {!result ? (
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                                    <div className="flex items-start">
                                        <AlertCircle className="text-blue-500 mr-3 flex-shrink-0 mt-0.5" size={20} />
                                        <p className="text-sm text-blue-700">
                                            Vimshottari Dasha system divides your life into planetary periods. Each planet rules for a specific duration and influences different aspects of your life.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Time of Birth</label>
                                    <input
                                        type="time"
                                        value={formData.timeOfBirth}
                                        onChange={(e) => setFormData({ ...formData, timeOfBirth: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Place of Birth</label>
                                    <input
                                        type="text"
                                        value={formData.placeOfBirth}
                                        onChange={(e) => setFormData({ ...formData, placeOfBirth: e.target.value })}
                                        placeholder="City, Country"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader className="animate-spin mx-auto" size={20} /> : 'Calculate Dasha Periods'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Current Mahadasha */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Current Mahadasha (Major Period)</h2>
                                <div className={`bg-gradient-to-r ${planetColors[result.currentDasha.planet]} p-6 rounded-xl text-white`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-3xl font-bold">{result.currentDasha.planet}</h3>
                                        <Calendar size={32} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="opacity-90">Start Date</p>
                                            <p className="font-bold">{result.currentDasha.startDate}</p>
                                        </div>
                                        <div>
                                            <p className="opacity-90">End Date</p>
                                            <p className="font-bold">{result.currentDasha.endDate}</p>
                                        </div>
                                    </div>
                                    <p className="mt-4 text-sm opacity-90">Duration: {result.currentDasha.duration}</p>
                                </div>
                            </div>

                            {/* Current Antardasha */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Current Antardasha (Sub-Period)</h2>
                                <div className={`bg-gradient-to-r ${planetColors[result.currentAntardasha.planet]} p-6 rounded-xl text-white`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-2xl font-bold">{result.currentAntardasha.planet}</h3>
                                        <TrendingUp size={28} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="opacity-90">Start Date</p>
                                            <p className="font-bold">{result.currentAntardasha.startDate}</p>
                                        </div>
                                        <div>
                                            <p className="opacity-90">End Date</p>
                                            <p className="font-bold">{result.currentAntardasha.endDate}</p>
                                        </div>
                                    </div>
                                    <p className="mt-4 text-sm opacity-90">Duration: {result.currentAntardasha.duration}</p>
                                </div>
                            </div>

                            {/* Predictions */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Predictions & Guidance</h2>
                                <div className="space-y-4">
                                    <div className="bg-purple-50 p-6 rounded-xl">
                                        <h3 className="font-bold text-purple-900 mb-2">Current Period Influence</h3>
                                        <p className="text-gray-700">{result.predictions.current}</p>
                                    </div>
                                    <div className="bg-blue-50 p-6 rounded-xl">
                                        <h3 className="font-bold text-blue-900 mb-2">Sub-Period Effects</h3>
                                        <p className="text-gray-700">{result.predictions.upcoming}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Upcoming Dashas */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Mahadashas</h2>
                                <div className="space-y-3">
                                    {result.upcomingDashas.map((dasha, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${planetColors[dasha.planet]} flex items-center justify-center text-white font-bold`}>
                                                    {dasha.planet[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800">{dasha.planet} Mahadasha</p>
                                                    <p className="text-sm text-gray-600">Starts: {dasha.startDate}</p>
                                                </div>
                                            </div>
                                            <span className="text-sm font-semibold text-gray-600">{dasha.duration}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => setResult(null)}
                                className="w-full bg-white border-2 border-green-600 text-green-600 px-8 py-3 rounded-full font-bold hover:bg-green-50"
                            >
                                Calculate for Another Person
                            </button>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button onClick={() => navigate('/astrology/premium')} className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold">
                            <ChevronRight size={18} className="rotate-180" />
                            Back to Astrology Features
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyDasha;
