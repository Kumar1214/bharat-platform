import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Gem, BookOpen, Heart, ChevronRight, Loader, Sparkles } from 'lucide-react';

const AstrologyRemedies = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        concern: '',
        dateOfBirth: '',
        timeOfBirth: ''
    });

    const concerns = [
        'Career & Business',
        'Love & Relationships',
        'Health & Wellness',
        'Finance & Wealth',
        'Education & Learning',
        'Family & Children',
        'Legal Issues',
        'Mental Peace'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Mock remedies - Replace with actual API call
        setTimeout(() => {
            setResult({
                concern: formData.concern,
                planetaryInfluence: {
                    weak: ['Saturn', 'Mars'],
                    strong: ['Jupiter', 'Venus'],
                    afflicted: ['Moon']
                },
                remedies: {
                    gemstones: [
                        { name: 'Blue Sapphire', planet: 'Saturn', weight: '5-7 carats', finger: 'Middle finger', day: 'Saturday', benefit: 'Strengthens Saturn, brings discipline and success' },
                        { name: 'Red Coral', planet: 'Mars', weight: '7-9 carats', finger: 'Ring finger', day: 'Tuesday', benefit: 'Boosts energy, courage, and confidence' }
                    ],
                    mantras: [
                        { name: 'Shani Mantra', text: 'Om Sham Shanaishcharaya Namah', count: '108 times daily', time: 'Saturday morning', benefit: 'Pacifies Saturn, removes obstacles' },
                        { name: 'Mangal Mantra', text: 'Om Kram Kreem Kraum Sah Bhaumaya Namah', count: '108 times daily', time: 'Tuesday morning', benefit: 'Strengthens Mars, increases vitality' }
                    ],
                    rituals: [
                        { name: 'Shani Shanti Puja', description: 'Special worship to appease Saturn', frequency: 'Once during Saturn transit', benefit: 'Reduces malefic effects of Saturn' },
                        { name: 'Hanuman Chalisa', description: 'Recitation of Hanuman prayers', frequency: 'Daily, especially on Tuesdays', benefit: 'Protection from negative energies' }
                    ],
                    donations: [
                        { item: 'Black sesame seeds, iron items', day: 'Saturday', beneficiary: 'Poor or elderly', benefit: 'Appeases Saturn' },
                        { item: 'Red lentils, jaggery', day: 'Tuesday', beneficiary: 'Temple or needy', benefit: 'Strengthens Mars' }
                    ],
                    lifestyle: [
                        'Wake up early and meditate during Brahma Muhurta (4-6 AM)',
                        'Practice yoga and pranayama regularly',
                        'Avoid non-vegetarian food on Saturdays and Tuesdays',
                        'Maintain cleanliness and discipline in daily routine',
                        'Help elderly people and serve them with respect'
                    ]
                }
            });
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-orange-50 via-yellow-50 to-amber-50 pt-20 sm:pt-24 md:pt-28 pb-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-yellow-600 text-white px-6 py-2 rounded-full mb-4">
                            <Shield size={18} />
                            <span className="font-semibold">Remedies & Solutions</span>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent mb-4">
                            Astrological Remedies
                        </h1>
                        <p className="text-lg text-gray-600">Personalized remedies for planetary doshas and afflictions</p>
                    </div>

                    {!result ? (
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">What area needs improvement?</label>
                                    <select
                                        value={formData.concern}
                                        onChange={(e) => setFormData({ ...formData, concern: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                                    >
                                        <option value="">Select your concern</option>
                                        {concerns.map(concern => <option key={concern} value={concern}>{concern}</option>)}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                                        <input
                                            type="date"
                                            value={formData.dateOfBirth}
                                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Time of Birth</label>
                                        <input
                                            type="time"
                                            value={formData.timeOfBirth}
                                            onChange={(e) => setFormData({ ...formData, timeOfBirth: e.target.value })}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-orange-600 to-yellow-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader className="animate-spin mx-auto" size={20} /> : 'Get Personalized Remedies'}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Planetary Analysis */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Planetary Analysis for {result.concern}</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-red-50 p-4 rounded-lg">
                                        <h3 className="font-bold text-red-900 mb-2">Weak Planets</h3>
                                        <div className="space-y-1">
                                            {result.planetaryInfluence.weak.map((planet, i) => (
                                                <span key={i} className="block text-red-700">{planet}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <h3 className="font-bold text-green-900 mb-2">Strong Planets</h3>
                                        <div className="space-y-1">
                                            {result.planetaryInfluence.strong.map((planet, i) => (
                                                <span key={i} className="block text-green-700">{planet}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-orange-50 p-4 rounded-lg">
                                        <h3 className="font-bold text-orange-900 mb-2">Afflicted Planets</h3>
                                        <div className="space-y-1">
                                            {result.planetaryInfluence.afflicted.map((planet, i) => (
                                                <span key={i} className="block text-orange-700">{planet}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Gemstone Remedies */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Gem className="text-purple-600" size={28} />
                                    <h2 className="text-2xl font-bold text-gray-800">Gemstone Remedies</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {result.remedies.gemstones.map((gem, index) => (
                                        <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl">
                                            <h3 className="text-xl font-bold text-purple-900 mb-3">{gem.name}</h3>
                                            <div className="space-y-2 text-sm">
                                                <p><span className="font-semibold">Planet:</span> {gem.planet}</p>
                                                <p><span className="font-semibold">Weight:</span> {gem.weight}</p>
                                                <p><span className="font-semibold">Finger:</span> {gem.finger}</p>
                                                <p><span className="font-semibold">Wear on:</span> {gem.day}</p>
                                                <p className="text-purple-700 mt-3">{gem.benefit}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Mantra Remedies */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <BookOpen className="text-blue-600" size={28} />
                                    <h2 className="text-2xl font-bold text-gray-800">Mantra Remedies</h2>
                                </div>
                                <div className="space-y-4">
                                    {result.remedies.mantras.map((mantra, index) => (
                                        <div key={index} className="bg-blue-50 p-6 rounded-xl">
                                            <h3 className="text-lg font-bold text-blue-900 mb-2">{mantra.name}</h3>
                                            <p className="text-xl text-blue-800 font-semibold mb-3 italic">"{mantra.text}"</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                                <p><span className="font-semibold">Chant:</span> {mantra.count}</p>
                                                <p><span className="font-semibold">Best time:</span> {mantra.time}</p>
                                            </div>
                                            <p className="text-blue-700 mt-3">{mantra.benefit}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Rituals & Pujas */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Sparkles className="text-yellow-600" size={28} />
                                    <h2 className="text-2xl font-bold text-gray-800">Rituals & Pujas</h2>
                                </div>
                                <div className="space-y-4">
                                    {result.remedies.rituals.map((ritual, index) => (
                                        <div key={index} className="bg-yellow-50 p-6 rounded-xl">
                                            <h3 className="text-lg font-bold text-yellow-900 mb-2">{ritual.name}</h3>
                                            <p className="text-gray-700 mb-2">{ritual.description}</p>
                                            <div className="flex items-center gap-4 text-sm">
                                                <span className="font-semibold">Frequency: {ritual.frequency}</span>
                                            </div>
                                            <p className="text-yellow-700 mt-3">{ritual.benefit}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Donations */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Heart className="text-red-600" size={28} />
                                    <h2 className="text-2xl font-bold text-gray-800">Charitable Donations</h2>
                                </div>
                                <div className="space-y-3">
                                    {result.remedies.donations.map((donation, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                                            <div>
                                                <p className="font-bold text-gray-800">{donation.item}</p>
                                                <p className="text-sm text-gray-600">Donate on {donation.day} to {donation.beneficiary}</p>
                                            </div>
                                            <span className="text-sm text-red-700 font-semibold">{donation.benefit}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Lifestyle Changes */}
                            <div className="bg-white rounded-2xl shadow-xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Lifestyle Recommendations</h2>
                                <ul className="space-y-3">
                                    {result.remedies.lifestyle.map((tip, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                                {index + 1}
                                            </span>
                                            <span className="text-gray-700">{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                onClick={() => setResult(null)}
                                className="w-full bg-white border-2 border-orange-600 text-orange-600 px-8 py-3 rounded-full font-bold hover:bg-orange-50"
                            >
                                Get Remedies for Another Concern
                            </button>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <button onClick={() => navigate('/astrology/premium')} className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold">
                            <ChevronRight size={18} className="rotate-180" />
                            Back to Astrology Features
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AstrologyRemedies;
