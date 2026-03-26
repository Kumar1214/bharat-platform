import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Heart, Users, Phone, Mail, Globe, Share2, Award, UserCheck, UserPlus } from 'lucide-react';
import Button from '../components/Button';
import { contentService } from '../services/api';
import { useData } from '../context/DataContext.jsx';
import EngagementBar from '../components/engagement/EngagementBar';
import toast from 'react-hot-toast';

const GaushalaSingle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [gaushala, setGaushala] = useState(null);
    const [cows, setCows] = useState([]);
    const [loading, setLoading] = useState(true);
    const { trackEngagement } = useData();

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Gaushala Details
                let gaushalaData = null;
                try {
                    const response = await contentService.getGaushalaById(id);
                    gaushalaData = response.data.data || response.data;
                } catch (err) {
                    console.warn("Failed to fetch gaushala by ID, using mock", err);
                }

                // Track view
                if (gaushalaData && trackEngagement) {
                    trackEngagement('gaushala', id, 'view').catch(err =>
                        console.warn('Failed to track gaushala view:', err)
                    );
                }

                // Mock data fallback or ensure structure...
                if (!gaushalaData || !gaushalaData.name) {
                    gaushalaData = {
                        id: id,
                        name: 'Shri Krishna Gaushala',
                        location: 'Vrindavan, Uttar Pradesh', // Ensure string
                        image: 'https://images.unsplash.com/photo-1596733430284-f74377bc2184?auto=format&fit=crop&q=80&w=800',
                        description: 'A dedicated sanctuary for the protection and service of cows. We provide shelter, medical care, and a loving environment for over 500 indigenous cows.',
                        established: 2010,
                        cowCount: 520,
                        staffCount: 15, // New Field
                        timings: '6:00 AM - 7:00 PM', // New Field
                        services: ['Cow Shelter', 'Medical Care', 'Organic Farming', 'Gau Mutra Therapy'], // New Field
                        achievements: ['Best Gaushala Award 2023', 'Zero Mortality Rate 2024'], // New Field
                        gallery: [
                            'https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&q=80&w=400',
                            'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=400',
                            'https://images.unsplash.com/photo-1596733430284-f74377bc2184?auto=format&fit=crop&q=80&w=400'
                        ], // New Field
                        contact: { phone: '+91 98765 43210', email: 'contact@krishnagaushala.org', website: 'www.krishnagaushala.org' }
                    };
                }
                setGaushala(gaushalaData);

                // Mock Cows Data (Can be replaced with API call later)
                const mockCows = [
                    { id: 'c1', name: 'Gauri', breed: 'Gir', age: 5, gender: 'Female', image: 'https://images.unsplash.com/photo-1541625810516-44f1ce894de9?auto=format&fit=crop&q=80&w=400', status: 'Healthy' },
                    { id: 'c2', name: 'Nandi', breed: 'Sahiwal', age: 3, gender: 'Male', image: 'https://images.unsplash.com/photo-1596733430284-f74377bc2184?auto=format&fit=crop&q=80&w=800', status: 'Injured (Recovering)' },
                    { id: 'c3', name: 'Shyama', breed: 'Rathi', age: 7, gender: 'Female', image: 'https://plus.unsplash.com/premium_photo-1661962360244-123456789abc?auto=format&fit=crop&q=80&w=400', status: 'Healthy' },
                    { id: 'c4', name: 'Gopala', breed: 'Tharparkar', age: 2, gender: 'Male', image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=400', status: 'Healthy' }
                ];
                setCows(mockCows);

            } catch (error) {
                console.error("Error fetching details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: gaushala.name,
                text: gaushala.description,
                url: window.location.href,
            }).then(() => {
                if (trackEngagement) {
                    trackEngagement('gaushala', id, 'share', 'web-native').catch(err =>
                        console.warn('Failed to track share:', err)
                    );
                }
            }).catch(console.error);
        } else {
            const url = window.location.href;
            navigator.clipboard.writeText(url);
            toast.success('Link copied to clipboard!');
            if (trackEngagement) {
                trackEngagement('gaushala', id, 'share', 'copy-link').catch(err =>
                    console.warn('Failed to track share:', err)
                );
            }
        }
    };



    const handleBookmark = () => {
        if (trackEngagement) {
            trackEngagement('gaushala', id, 'bookmark').catch(err =>
                console.warn('Failed to track bookmark:', err)
            );
        }
    };

    // Follow Logic
    const [isFollowing, setIsFollowing] = useState(false);
    useEffect(() => {
        const stored = localStorage.getItem(`follow-gaushala-${id}`);
        if (stored) setIsFollowing(JSON.parse(stored));
    }, [id]);

    const handleFollow = () => {
        const newState = !isFollowing;
        setIsFollowing(newState);
        localStorage.setItem(`follow-gaushala-${id}`, JSON.stringify(newState));
        if (newState && trackEngagement) trackEngagement('gaushala', id, 'follow');
    };

    // Donation State
    const [showDonationModal, setShowDonationModal] = useState(false);
    const [donationAmount, setDonationAmount] = useState(0);
    const [donorInfo, setDonorInfo] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    const handleDonate = async () => {
        try {
            // Create Razorpay order
            const orderResponse = await contentService.createDonationOrder({
                amount: donationAmount,
                gaushalaId: id,
                donorName: donorInfo.name,
                donorEmail: donorInfo.email,
                donorPhone: donorInfo.phone,
                message: donorInfo.message
            });

            const { order, donationId } = orderResponse.data;

            // Initialize Razorpay
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
                amount: order.amount,
                currency: order.currency,
                name: gaushala.name,
                description: 'Gaushala Donation',
                order_id: order.id,
                handler: async function (response) {
                    // Verify payment
                    try {
                        await contentService.verifyDonation({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            donationId
                        });
                        toast.success('Thank you for your donation! 🙏');
                        setShowDonationModal(false);
                        setDonationAmount(0);
                        setDonorInfo({ name: '', email: '', phone: '', message: '' });
                    } catch (error) {
                        console.error('Payment verification failed:', error);
                        toast.error('Payment verification failed. Please contact support.');
                    }
                },
                prefill: {
                    name: donorInfo.name,
                    email: donorInfo.email,
                    contact: donorInfo.phone
                },
                theme: {
                    color: '#059669'
                }
            };

            // @ts-ignore - Razorpay is loaded via script tag
            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error('Donation error:', error);
            toast.error('Failed to initiate donation. Please try again.');
        }
    };

    if (loading) return (
        <div className="container mt-lg p-8 text-center min-h-[50vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    if (!gaushala) {
        return (
            <div className="container mt-lg text-center" style={{ padding: '100px 0' }}>
                <h2>Gaushala Not Found</h2>
                <Button onClick={() => navigate('/gaushala')}>Back to Listing</Button>
            </div>
        );
    }

    // Helper to safely get location string
    const getLocationString = (loc) => {
        if (!loc) return 'Location not available';
        if (typeof loc === 'string') return loc;
        if (typeof loc === 'object') {
            return loc.formattedAddress || loc.address || `${loc.city || ''} ${loc.state || ''}`.trim() || 'India';
        }
        return 'India';
    };

    const locationString = getLocationString(gaushala.location);

    return (
        <div>
            {/* Banner Header */}
            <div style={{
                position: 'relative',
                height: '400px',
                width: '100%',
                backgroundColor: '#1F2937'
            }}>
                <img
                    src={gaushala.image || 'https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&q=80&w=1200'}
                    alt={gaushala.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
                />
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: 'var(--spacing-3xl) 0'
                }}>
                    <div className="container">
                        <button
                            onClick={() => navigate('/gaushala')}
                            style={{
                                position: 'absolute', top: '2rem', left: 'max(1rem, calc((100% - 1200px) / 2))',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                color: 'white', background: 'rgba(255,255,255,0.2)',
                                backdropFilter: 'blur(4px)', padding: '8px 16px',
                                borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer',
                                fontWeight: 500
                            }}
                        >
                            <ArrowLeft size={18} /> Back
                        </button>

                        <div style={{ color: 'white' }}>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                                <span style={{
                                    backgroundColor: '#059669', color: 'white',
                                    padding: '4px 12px', borderRadius: '4px',
                                    fontSize: '0.85rem', fontWeight: 600,
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}>
                                    <Award size={14} /> Registered Gaushala
                                </span>
                                {gaushala.established && (
                                    <span style={{
                                        backgroundColor: 'rgba(255,255,255,0.2)', color: 'white',
                                        padding: '4px 12px', borderRadius: '4px',
                                        fontSize: '0.85rem', fontWeight: 600
                                    }}>
                                        Est. {gaushala.established}
                                    </span>
                                )}
                                <button
                                    onClick={handleFollow}
                                    style={{
                                        marginLeft: 'auto',
                                        backgroundColor: isFollowing ? 'white' : '#059669',
                                        color: isFollowing ? '#059669' : 'white',
                                        border: 'none',
                                        padding: '8px 24px',
                                        borderRadius: 'var(--radius-full)',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {isFollowing ? <><UserCheck size={18} /> Following</> : <><UserPlus size={18} /> Follow</>}
                                </button>
                            </div>
                            <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.1 }}>{gaushala.name}</h1>
                            <p style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.9 }}>
                                <MapPin size={20} color="#34D399" /> {locationString}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container" style={{ marginTop: 'var(--spacing-2xl)', marginBottom: 'var(--spacing-4xl)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--spacing-2xl)' }}>

                    {/* Left Column: Details */}
                    <div>
                        {/* Action Buttons (Mobile friendly top) */}
                        {/* Engagement Bar */}
                        <EngagementBar
                            views={gaushala.viewCount || 0}
                            shares={gaushala.shareCount || 0}
                            bookmarks={gaushala.bookmarkCount || 0}
                            onShare={handleShare}
                            onBookmark={handleBookmark}
                            className="bg-white rounded-lg px-4 shadow-sm border border-gray-100"
                        />

                        <div className="card" style={{ padding: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '16px', borderBottom: '2px solid #F3F4F6', paddingBottom: '12px' }}>About Gaushala</h2>
                            <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: '#4B5563', marginBottom: '16px' }}>
                                {gaushala.description}
                            </p>

                            {/* New Sections: Timings, Services, Achievements */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div>
                                    <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>Timings</h4>
                                    <p style={{ color: '#4B5563' }}>{gaushala.timings || '6:00 AM - 7:00 PM'}</p>
                                </div>
                                {gaushala.services && (
                                    <div>
                                        <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>Services</h4>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {gaushala.services.map((svc, i) => (
                                                <span key={i} style={{ fontSize: '0.85rem', background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '4px' }}>{svc}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {gaushala.achievements && (
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>Achievements</h4>
                                    <ul style={{ paddingLeft: '20px', color: '#4B5563' }}>
                                        {gaushala.achievements.map((ach, i) => (
                                            <li key={i}>{ach}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                                <div style={{ backgroundColor: '#ECFDF5', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 700, color: '#059669' }}>{gaushala.cowCount || 0}</div>
                                    <div style={{ color: '#047857', fontWeight: 600 }}>Cows Protected</div>
                                </div>
                                <div style={{ backgroundColor: '#FFF7ED', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 700, color: '#EA580C' }}>{gaushala.staffCount || 0}</div>
                                    <div style={{ color: '#9A3412', fontWeight: 600 }}>Staff Members</div>
                                </div>
                                <div style={{ backgroundColor: '#FEF3C7', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 700, color: '#D97706' }}>Active</div>
                                    <div style={{ color: '#B45309', fontWeight: 600 }}>Status</div>
                                </div>
                            </div>
                        </div>

                        {/* Gallery Section */}
                        {gaushala.gallery && gaushala.gallery.length > 0 && (
                            <div className="card" style={{ padding: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '16px' }}>Gallery</h2>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                                    {gaushala.gallery.map((img, i) => (
                                        <div key={i} style={{ height: '120px', borderRadius: '8px', overflow: 'hidden' }}>
                                            <img src={img} alt={`Gallery ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Cows Listing */}
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '20px' }}>Meet Our Cows</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
                            {cows.map(cow => (
                                <div key={cow.id} className="card" style={{ overflow: 'hidden', padding: 0 }}>
                                    <div style={{ height: '160px', overflow: 'hidden' }}>
                                        <img src={cow.image} alt={cow.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1.0)'}
                                        />
                                    </div>
                                    <div style={{ padding: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{cow.name}</h3>
                                            <span style={{ fontSize: '0.8rem', background: '#F3F4F6', padding: '2px 8px', borderRadius: '4px' }}>{cow.breed}</span>
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#6B7280' }}>
                                            {String(cow.status)}
                                        </div>
                                        <button style={{ width: '100%', marginTop: '12px', padding: '8px', border: '1px solid #059669', color: '#059669', background: 'transparent', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>
                                            Adopt
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: Sidebar */}
                    <div>
                        <div className="card" style={{ padding: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)', position: 'sticky', top: '100px' }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>Contact Information</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {gaushala.contact?.phone && (
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <div style={{ padding: '10px', background: '#F3F4F6', borderRadius: '50%' }}><Phone size={18} color="#4B5563" /></div>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>Phone</div>
                                            <div style={{ fontWeight: 500 }}>{String(gaushala.contact.phone)}</div>
                                        </div>
                                    </div>
                                )}
                                {gaushala.contact?.email && (
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <div style={{ padding: '10px', background: '#F3F4F6', borderRadius: '50%' }}><Mail size={18} color="#4B5563" /></div>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>Email</div>
                                            <div style={{ fontWeight: 500 }}>{String(gaushala.contact.email)}</div>
                                        </div>
                                    </div>
                                )}
                                {gaushala.contact?.website && (
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <div style={{ padding: '10px', background: '#F3F4F6', borderRadius: '50%' }}><Globe size={18} color="#4B5563" /></div>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>Website</div>
                                            <div style={{ fontWeight: 500 }}>{String(gaushala.contact.website)}</div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <hr style={{ margin: '24px 0', borderTop: '1px solid #E5E7EB' }} />

                            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>Support This Gaushala</h3>
                            <Button
                                variant="primary"
                                style={{ width: '100%', marginBottom: '12px', background: '#059669', borderColor: '#059669' }}
                                onClick={() => setShowDonationModal(true)}
                            >
                                <Heart size={18} style={{ marginRight: '8px' }} /> Donate Now
                            </Button>

                            <hr style={{ margin: '24px 0', borderTop: '1px solid #E5E7EB' }} />

                            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>Location</h3>
                            <div className="h-64 sm:h-[400px] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    loading="lazy"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                    src={`https://www.google.com/maps/embed/v1/place?key=${window.__DYNAMIC_KEYS__?.googleMaps?.apiKey}&q=${encodeURIComponent(locationString)}`}
                                ></iframe>
                            </div>
                            <Button variant="secondary" style={{ width: '100%', marginTop: '16px' }} onClick={handleShare}>
                                <Share2 size={18} style={{ marginRight: '8px' }} /> Share Gaushala
                            </Button>
                        </div>
                    </div>

                </div>
            </div>

            {/* Donation Modal */}
            {showDonationModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }} onClick={() => setShowDonationModal(false)}>
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        maxWidth: '500px',
                        width: '100%',
                        padding: '32px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Support {gaushala.name}</h2>
                        <p style={{ color: '#6B7280', marginBottom: '24px' }}>Your donation helps us care for our cows and maintain the gaushala.</p>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Donation Amount (₹)</label>
                            <input
                                type="number"
                                value={donationAmount}
                                onChange={(e) => setDonationAmount(Number(e.target.value))}
                                placeholder="Enter amount"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '1px solid #D1D5DB',
                                    borderRadius: '8px',
                                    fontSize: '1rem'
                                }}
                            />
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                                {[500, 1000, 2500, 5000].map(amt => (
                                    <button
                                        key={amt}
                                        onClick={() => setDonationAmount(amt)}
                                        style={{
                                            padding: '8px 16px',
                                            border: '1px solid #059669',
                                            background: donationAmount == amt ? '#059669' : 'white',
                                            color: donationAmount == amt ? 'white' : '#059669',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontWeight: 600
                                        }}
                                    >
                                        ₹{amt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Your Name</label>
                            <input
                                type="text"
                                value={donorInfo.name}
                                onChange={(e) => setDonorInfo({ ...donorInfo, name: e.target.value })}
                                placeholder="Enter your name"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '1px solid #D1D5DB',
                                    borderRadius: '8px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Email</label>
                            <input
                                type="email"
                                value={donorInfo.email}
                                onChange={(e) => setDonorInfo({ ...donorInfo, email: e.target.value })}
                                placeholder="your@email.com"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '1px solid #D1D5DB',
                                    borderRadius: '8px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Phone (Optional)</label>
                            <input
                                type="tel"
                                value={donorInfo.phone}
                                onChange={(e) => setDonorInfo({ ...donorInfo, phone: e.target.value })}
                                placeholder="+91 XXXXX XXXXX"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '1px solid #D1D5DB',
                                    borderRadius: '8px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px' }}>Message (Optional)</label>
                            <textarea
                                rows={3}
                                value={donorInfo.message}
                                onChange={(e) => setDonorInfo({ ...donorInfo, message: e.target.value })}
                                placeholder="Leave a message..."
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '1px solid #D1D5DB',
                                    borderRadius: '8px'
                                }}
                            ></textarea>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Button
                                variant="secondary"
                                style={{ flex: 1 }}
                                onClick={() => setShowDonationModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                style={{ flex: 1, background: '#059669', borderColor: '#059669' }}
                                onClick={handleDonate}
                                disabled={!donationAmount || !donorInfo.name || !donorInfo.email}
                            >
                                Proceed to Pay
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GaushalaSingle;
