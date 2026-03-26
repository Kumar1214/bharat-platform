import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Users, CheckCircle, XCircle, ChevronRight, Loader } from 'lucide-react';

const AstrologyCompatibility = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        yourSign: '',
        partnerSign: ''
    });

    const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Mock compatibility result
        setTimeout(() => {
            setResult({
                score: Math.floor(Math.random() * 40) + 60,
                gunMilan: Math.floor(Math.random() * 15) + 21,
                manglikDosha: Math.random() > 0.5,
                nadiDosha: Math.random() > 0.7,
                summary: 'You both share great compatibility! Your relationship has strong potential for long-term success.'
            });
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 via-red-50 to-purple-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-pink-600 text-white px-6 py-2 rounded-full mb-4">
                            <Heart size={18} />
                            <span className="font-semibold">Compatibility Analysis</span>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent mb-4">
                            Love Compatibility
                        </h1>
                        <p className="text-lg text-gray-600">Check your relationship compatibility based on Vedic astrology</p>
                    </div>

                    {!result ? (
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Zodiac Sign</label>
                                    <select
                                        value={formData.yourSign}
                                        onChange={(e) => setFormData({ ...formData, yourSign: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                                    >
                                        <option value="">Select your sign</option>
                                        {zodiacSigns.map(sign => <option key={sign} value={sign}>{sign}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Partner's Zodiac Sign</label>
                                    <select
                                        value={formData.partnerSign}
                                        onChange={(e) => setFormData({ ...formData, partnerSign: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
                                    >
                                        <option value="">Select partner's sign</option>
                                        {zodiacSigns.map(sign => <option key={sign} value={sign}>{sign}</option>)}
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-red-600 to-pink-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader className="animate-spin mx-auto" size={20} /> : 'Check Compatibility'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
                            <div className="text-center">
                                <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
                                    <span className="text-5xl font-bold text-white">{result.score}%</span>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Compatibility Score</h2>
                                <p className="text-gray-600">{result.summary}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-purple-50 p-4 rounded-lg text-center">
                                    <p className="text-sm text-gray-600 mb-1">Gun Milan</p>
                                    <p className="text-2xl font-bold text-purple-600">{result.gunMilan}/36</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg text-center">
                                    <p className="text-sm text-gray-600 mb-1">Manglik Dosha</p>
                                    <div className="flex items-center justify-center gap-2">
                                        {result.manglikDosha ? <XCircle className="text-red-500" /> : <CheckCircle className="text-green-500" />}
                                        <span className="font-bold">{result.manglikDosha ? 'Present' : 'Absent'}</span>
                                    </div>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg text-center">
                                    <p className="text-sm text-gray-600 mb-1">Nadi Dosha</p>
                                    <div className="flex items-center justify-center gap-2">
                                        {result.nadiDosha ? <XCircle className="text-red-500" /> : <CheckCircle className="text-green-500" />}
                                        <span className="font-bold">{result.nadiDosha ? 'Present' : 'Absent'}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setResult(null)}
                                className="w-full bg-white border-2 border-pink-600 text-pink-600 px-8 py-3 rounded-full font-bold hover:bg-pink-50"
                            >
                                Check Another Compatibility
                            </button>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button onClick={() => navigate('/astrology/premium')} className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 font-semibold">
                            <ChevronRight size={18} className="rotate-180" />
                            Back to Astrology Features
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyCompatibility;
