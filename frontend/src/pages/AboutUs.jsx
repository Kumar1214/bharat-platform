import React from 'react';
import { Target, Eye, Heart, BookOpen, Users, ShoppingBag, Music, GraduationCap } from 'lucide-react';

const AboutUs = () => {
    const values = [
        { icon: <Target size={32} />, title: 'Our Mission', description: 'To preserve and promote traditional Indian knowledge systems while empowering communities through education and sustainable practices centered around cow welfare.' },
        { icon: <Eye size={32} />, title: 'Our Vision', description: 'A world where ancient wisdom meets modern technology, creating sustainable livelihoods and healthier communities through Gau-based economy.' },
        { icon: <Heart size={32} />, title: 'Our Values', description: 'Compassion for all beings, reverence for traditional knowledge, commitment to sustainability, and dedication to community empowerment.' },
    ];

    return (
        <div>
            {/* Hero Section */}
            <div style={{
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                padding: '4rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>About Bharat</h1>
                    <p style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto', opacity: 0.9 }}>
                        Bridging ancient wisdom with modern education to create a sustainable future
                    </p>
                </div>
            </div>

            <div className="container mt-lg">

                {/* Mission, Vision, Values */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: 'var(--spacing-xl)',
                    marginBottom: 'var(--spacing-3xl)'
                }}>
                    {values.map((value, idx) => (
                        <div key={idx} className="card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
                            <div style={{
                                color: 'var(--color-primary)',
                                marginBottom: 'var(--spacing-md)',
                                display: 'flex',
                                justifyContent: 'center'
                            }}>
                                {value.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-md)' }}>{value.title}</h3>
                            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{value.description}</p>
                        </div>
                    ))}
                </div>

                {/* Our Story */}
                <div style={{ marginBottom: 'var(--spacing-3xl)' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>Our Story</h2>
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                            Bharat was born from a simple yet powerful vision: to create a platform that honors India's rich heritage of cow-based sustainable living while providing modern educational tools and economic opportunities to communities.
                        </p>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                            Founded in 2024, we started as a comprehensive initiative to connect Gaushalas with conscious consumers, educators with learners, and traditional wisdom with modern technology. Today, we've grown into India's first integrated platform combining education, entertainment, e-commerce, astrology, and cow welfare.
                        </p>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--color-text-muted)' }}>
                            Our platform serves learners, educators, artists, astrologers, Gaushala owners, vendors, and conscious consumers, creating a thriving ecosystem where knowledge, culture, spirituality, and commerce intersect for the greater good.
                        </p>
                    </div>
                </div>

                {/* Platform Stats */}
                <div style={{
                    backgroundColor: '#FFF7ED',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--spacing-2xl)',
                    marginBottom: 'var(--spacing-3xl)'
                }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-xl)', textAlign: 'center', color: 'var(--color-primary)' }}>
                        Platform Impact
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 'var(--spacing-xl)',
                        textAlign: 'center'
                    }}>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                                <GraduationCap size={40} style={{ display: 'inline-block', marginBottom: '-8px' }} />
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>100+</div>
                            <div style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Courses & Exams</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                                <Heart size={40} style={{ display: 'inline-block', marginBottom: '-8px' }} />
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>50+</div>
                            <div style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Gaushalas Connected</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                                <ShoppingBag size={40} style={{ display: 'inline-block', marginBottom: '-8px' }} />
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>500+</div>
                            <div style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Products Available</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                                <Music size={40} style={{ display: 'inline-block', marginBottom: '-8px' }} />
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>1000+</div>
                            <div style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Music & Podcasts</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                                <BookOpen size={40} style={{ display: 'inline-block', marginBottom: '-8px' }} />
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>200+</div>
                            <div style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Knowledge Articles</div>
                        </div>
                    </div>
                </div>

                {/* What We Offer */}
                <div style={{ marginBottom: 'var(--spacing-3xl)' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-xl)', textAlign: 'center' }}>What We Offer</h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: 'var(--spacing-lg)'
                    }}>
                        {[
                            { title: 'Education', desc: 'Comprehensive courses, exams, quizzes, and certifications' },
                            { title: 'E-Commerce', desc: 'Authentic cow-based products and spiritual items' },
                            { title: 'Entertainment', desc: 'Music, podcasts, meditation, and cultural content' },
                            { title: 'Astrology', desc: 'Vedic astrology, Panchang, Kundali, and consultations' },
                            { title: 'Gaushala Support', desc: 'Direct donations and connections with cow shelters' },
                            { title: 'Community', desc: 'Forums, discussions, and knowledge sharing' }
                        ].map((item, idx) => (
                            <div key={idx} className="card" style={{ padding: 'var(--spacing-lg)' }}>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--color-primary)' }}>{item.title}</h3>
                                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AboutUs;
