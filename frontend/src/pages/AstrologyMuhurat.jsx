import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Calendar, ChevronRight, Loader, Star, Clock } from 'lucide-react';

const AstrologyMuhurat = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        eventType: '',
        preferredDate: '',
        location: ''
    });

    const eventTypes = [
        'Marriage/Wedding',
        'Engagement',
        'Griha Pravesh (Housewarming)',
        'Business Opening',
        'Vehicle Purchase',
        'Property Purchase',
        'Travel/Journey',
        'Education/Admission',
        'Surgery/Medical',
        'Naming Ceremony',
        'Thread Ceremony',
        'Other Auspicious Event'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Mock muhurat calculation - Replace with actual API call
        setTimeout(() => {
            setResult({
                eventType: formData.eventType,
                date: formData.preferredDate,
                location: formData.location,
                auspiciousTimes: [
                    {
                        time: '06:15 AM - 07:30 AM',
                        muhurat: 'Brahma Muhurta',
                        nakshatra: 'Rohini',
                        tithi: 'Shukla Panchami',
                        rating: 5,
                        description: 'Highly auspicious time. All planetary positions favorable. Best for important ceremonies.'
                    },
                    {
                        time: '10:45 AM - 12:00 PM',
                        muhurat: 'Abhijit Muhurat',
                        nakshatra: 'Mrigashira',
                        tithi: 'Shukla Panchami',
                        rating: 5,
                        description: 'Most powerful muhurat of the day. Removes all doshas. Excellent for any auspicious work.'
                    },
                    {
                        time: '02:30 PM - 03:45 PM',
                        muhurat: 'Vijaya Muhurat',
                        nakshatra: 'Ardra',
                        tithi: 'Shukla Panchami',
                        rating: 4,
                        description: 'Good for success-oriented activities. Favorable planetary alignment.'
                    }
                ],
                inauspiciousTimes: [
                    { time: '12:00 PM - 01:30 PM', reason: 'Rahu Kaal' },
                    { time: '04:30 PM - 06:00 PM', reason: 'Yamaganda Kaal' }
                ],
                recommendations: {
                    bestMuhurat: '10:45 AM - 12:00 PM (Abhijit Muhurat)',
                    nakshatra: 'Rohini, Mrigashira (Highly favorable)',
                    tithi: 'Shukla Panchami (Waxing moon - Auspicious)',
                    day: 'Wednesday (Mercury day - Good for communication and business)',
                    yoga: 'Siddha Yoga (Success-oriented)',
                    karana: 'Bava (Auspicious)',
                    panchak: 'No Panchak (Safe)',
                    notes: [
                        'Avoid Rahu Kaal and Yamaganda Kaal periods',
                        'Perform puja before starting the ceremony',
                        'Face East or North during the ceremony',
                        'Wear auspicious colors: Yellow, White, or Green'
                    ]
                }
            });
            setLoading(false);
        }, 1500);
    };

    const getRatingStars = (rating) => {
        return Array(5).fill(0).map((_, i) => (
            <Star key={i} size={16} className={i < rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'} />
        ));
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-full mb-4">
                            <Sparkles size={18} />
                            <span className="font-semibold">Muhurat Selection</span>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                            Auspicious Timings (Shubh Muhurat)
                        </h1>
                        <p className="text-lg text-gray-600">Find the perfect muhurat for your important life events</p>
                    </div>

                    {!result ? (
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
                                    <select
                                        value={formData.eventType}
                                        onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="">Select event type</option>
                                        {eventTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date</label>
                                    <input
                                        type="date"
                                        value={formData.preferredDate}
                                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="City, Country"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader className="animate-spin mx-auto" size={20} /> : 'Find Auspicious Timings'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Event Details */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Muhurat for {result.eventType}</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="text-indigo-600" size={20} />
                                        <span><span className="font-semibold">Date:</span> {new Date(result.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="text-purple-600" size={20} />
                                        <span><span className="font-semibold">Location:</span> {result.location}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Best Muhurat Highlight */}
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
                                <div className="flex items-center gap-3 mb-4">
                                    <Star className="fill-yellow-300 text-yellow-300" size={32} />
                                    <h2 className="text-2xl font-bold">Recommended Muhurat</h2>
                                </div>
                                <div className="text-3xl font-bold mb-2">{result.recommendations.bestMuhurat}</div>
                                <p className="text-indigo-100">This is the most auspicious time for your {result.eventType.toLowerCase()}</p>
                            </div>

                            {/* Auspicious Times */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">All Auspicious Timings</h2>
                                <div className="space-y-4">
                                    {result.auspiciousTimes.map((muhurat, index) => (
                                        <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border-l-4 border-green-500">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Clock className="text-green-600" size={20} />
                                                        <h3 className="text-xl font-bold text-gray-800">{muhurat.time}</h3>
                                                    </div>
                                                    <p className="text-green-700 font-semibold">{muhurat.muhurat}</p>
                                                </div>
                                                <div className="flex gap-1">
                                                    {getRatingStars(muhurat.rating)}
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                                                <p><span className="font-semibold">Nakshatra:</span> {muhurat.nakshatra}</p>
                                                <p><span className="font-semibold">Tithi:</span> {muhurat.tithi}</p>
                                            </div>
                                            <p className="text-gray-700 text-sm">{muhurat.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Inauspicious Times */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Times to Avoid</h2>
                                <div className="space-y-3">
                                    {result.inauspiciousTimes.map((time, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                                            <div className="flex items-center gap-3">
                                                <Clock className="text-red-600" size={20} />
                                                <span className="font-bold text-gray-800">{time.time}</span>
                                            </div>
                                            <span className="text-red-700 font-semibold">{time.reason}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Panchang Details */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Panchang Details</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-purple-50 p-4 rounded-lg">
                                        <p className="text-sm text-purple-600 mb-1">Nakshatra</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.nakshatra}</p>
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <p className="text-sm text-blue-600 mb-1">Tithi</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.tithi}</p>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <p className="text-sm text-green-600 mb-1">Yoga</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.yoga}</p>
                                    </div>
                                    <div className="bg-yellow-50 p-4 rounded-lg">
                                        <p className="text-sm text-yellow-600 mb-1">Karana</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.karana}</p>
                                    </div>
                                    <div className="bg-indigo-50 p-4 rounded-lg">
                                        <p className="text-sm text-indigo-600 mb-1">Day</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.day}</p>
                                    </div>
                                    <div className="bg-pink-50 p-4 rounded-lg">
                                        <p className="text-sm text-pink-600 mb-1">Panchak</p>
                                        <p className="font-bold text-gray-800">{result.recommendations.panchak}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Recommendations */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Important Notes & Recommendations</h2>
                                <ul className="space-y-3">
                                    {result.recommendations.notes.map((note, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                                {index + 1}
                                            </span>
                                            <span className="text-gray-700">{note}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                onClick={() => setResult(null)}
                                className="w-full bg-white border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-full font-bold hover:bg-indigo-50"
                            >
                                Find Muhurat for Another Event
                            </button>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button onClick={() => navigate('/astrology/premium')} className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold">
                            <ChevronRight size={18} className="rotate-180" />
                            Back to Astrology Features
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyMuhurat;
