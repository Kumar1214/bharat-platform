import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const DYNAMIC_PAGE_STYLES = `
    .cms-hover-scale {
        transition: transform 0.2s ease-in-out !important;
    }
    .cms-hover-scale:hover {
        transform: scale(1.05) !important;
    }
    .cms-hover-lift {
        transition: transform 0.3s ease, box-shadow 0.3s ease !important;
    }
    .cms-hover-lift:hover {
        transform: translateY(-5px) !important;
        box-shadow: 0 10px 20px rgba(0,0,0,0.15) !important;
    }
    .cms-newsletter-input:focus {
        border-color: #F97316 !important;
        box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.2) !important;
    }
`;

// Section Components
const HeroSection = ({ section }) => (
    <div style={{
        minHeight: section.config.height || '600px',
        backgroundImage: section.content.backgroundImage
            ? `url(${section.content.backgroundImage})`
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        textAlign: 'center'
    }}>
        {section.config.overlay && (
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: `rgba(0,0,0,${section.config.overlayOpacity || 0.5})`
            }}></div>
        )}
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px', position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 'bold', marginBottom: '1rem' }}>
                {section.content.heading}
            </h1>
            <p style={{ fontSize: 'clamp(1.1rem, 2vw, 1.5rem)', marginBottom: '2rem', opacity: 0.9 }}>
                {section.content.subheading}
            </p>
            {section.content.ctaText && (
                <a href={section.content.ctaLink} style={{ textDecoration: 'none' }}>
                    <button className="cms-hover-scale" style={{
                        padding: '15px 40px',
                        fontSize: '18px',
                        backgroundColor: '#fff',
                        color: '#667eea',
                        border: 'none',
                        borderRadius: '50px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                    }}
                    >
                        {section.content.ctaText}
                    </button>
                </a>
            )}
        </div>
    </div>
);

const TextSection = ({ section }) => (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: section.config.padding || '40px 20px' }}>
        <div
            style={{
                fontSize: section.config.fontSize || '16px',
                textAlign: section.config.textAlign || 'left',
                lineHeight: '1.6'
            }}
            dangerouslySetInnerHTML={{ __html: section.content.content }}
        />
    </div>
);

const ImageSection = ({ section }) => (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        {section.content.src ? (
            <div style={{ textAlign: 'center' }}>
                <img
                    src={section.content.src}
                    alt={section.config.alt || section.content.caption}
                    style={{
                        width: section.config.width || '100%',
                        height: section.config.height || 'auto',
                        borderRadius: '8px',
                        maxWidth: '100%'
                    }}
                />
                {section.content.caption && (
                    <p style={{ marginTop: '10px', color: '#666', fontSize: '14px' }}>
                        {section.content.caption}
                    </p>
                )}
            </div>
        ) : (
            <div style={{ backgroundColor: '#f0f0f0', padding: '40px', textAlign: 'center', borderRadius: '8px' }}>
                <p>No image selected</p>
            </div>
        )}
    </div>
);

const CTASection = ({ section }) => (
    <div style={{ backgroundColor: '#f8f9fa', padding: '80px 20px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 'bold', marginBottom: '1rem' }}>
                {section.content.heading}
            </h2>
            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.3rem)', marginBottom: '2rem', color: '#666' }}>
                {section.content.description}
            </p>
            <a href={section.content.buttonLink} style={{ textDecoration: 'none' }}>
                <button className="cms-hover-scale" style={{
                    padding: '15px 40px',
                    fontSize: '18px',
                    backgroundColor: section.config.buttonColor || '#1976d2',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                }}
                >
                    {section.content.buttonText}
                </button>
            </a>
        </div>
    </div>
);

const FeaturesSection = ({ section }) => (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '80px 20px' }}>
        <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fit, minmax(250px, 1fr))`,
            gap: '40px'
        }}>
            {section.content.items?.map((item, index) => (
                <div key={index} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: section.config.iconSize || '48px', marginBottom: '1rem' }}>
                        {item.icon}
                    </div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                        {item.title}
                    </h3>
                    <p style={{ color: '#666', lineHeight: '1.6' }}>
                        {item.description}
                    </p>
                </div>
            ))}
        </div>
    </div>
);

const StatsSection = ({ section }) => (
    <div style={{ backgroundColor: '#1976d2', color: 'white', padding: '80px 20px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
                gap: '40px'
            }}>
                {section.content.items?.map((item, index) => (
                    <div key={index} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 'bold' }}>
                            {item.value}
                        </div>
                        <div style={{ fontSize: '1.2rem', opacity: 0.9, marginTop: '0.5rem' }}>
                            {item.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const CustomSection = ({ section }) => (
    <div dangerouslySetInnerHTML={{ __html: section.content.html }} />
);

const SpacerSection = ({ section }) => (
    <div style={{ height: section.config.height || '50px', backgroundColor: section.config.backgroundColor || 'transparent' }}></div>
);

const DividerSection = ({ section }) => (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        <hr style={{
            border: 'none',
            borderTop: `${section.config.thickness || '1px'} ${section.config.style || 'solid'} ${section.config.color || '#E5E7EB'}`,
            margin: `${section.config.margin || '40px'} 0`
        }} />
    </div>
);

const VideoSection = ({ section }) => (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{
            position: 'relative',
            paddingBottom: '56.25%',
            height: 0,
            overflow: 'hidden',
            borderRadius: '16px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
        }}>
            <iframe
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                src={section.content.videoUrl}
                title="Video Player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            ></iframe>
        </div>
    </div>
);

const NewsletterSection = ({ section }) => (
    <div style={{
        backgroundColor: section.config.backgroundColor || '#F3F4F6',
        padding: '80px 20px',
        textAlign: 'center'
    }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>{section.content.heading}</h2>
            <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2.5rem' }}>{section.content.subheading}</p>
            <form onSubmit={(e) => e.preventDefault()}>
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '15px',
                    maxWidth: '500px',
                    margin: '0 auto'
                }}>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        style={{
                            flex: 1,
                            padding: '15px 25px',
                            borderRadius: '50px',
                            border: '1px solid #ddd',
                            outline: 'none',
                            fontSize: '16px'
                        }}
                    />
                    <button style={{
                        padding: '15px 35px',
                        borderRadius: '50px',
                        backgroundColor: '#F97316',
                        color: 'white',
                        border: 'none',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        fontSize: '16px'
                    }}>
                        {section.content.buttonText || 'Subscribe'}
                    </button>
                </div>
            </form>
        </div>
    </div>
);

const SocialSection = ({ section }) => (
    <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>{section.content.heading || 'Connect with Us'}</h3>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '25px' }}>
            {section.content.links?.map((link, idx) => (
                <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="cms-hover-lift" style={{
                    width: '60px',
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                    color: section.config.iconColor || '#1F5B6B',
                    fontSize: '24px',
                    textDecoration: 'none'
                }}>
                    {link.icon || '🔗'}
                </a>
            ))}
        </div>
    </div>
);

const PlaceholderSection = ({ section }) => (
    <div style={{ padding: '40px 20px', backgroundColor: '#f9f9f9' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            <p style={{ color: '#999', fontSize: '14px' }}>
                {section.type.charAt(0).toUpperCase() + section.type.slice(1)} Section (Coming Soon)
            </p>
        </div>
    </div>
);

const DynamicPage = () => {
    const { slug } = useParams();
    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPage();
    }, [slug]);

    const fetchPage = async () => {
        try {
            const res = await fetch(`/api/pages/${slug}`);
            if (!res.ok) {
                throw new Error('Page not found');
            }
            const data = await res.json();
            setPage(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const renderSection = (section) => {
        switch (section.type) {
            case 'hero':
                return <HeroSection key={section.id} section={section} />;
            case 'text':
                return <TextSection key={section.id} section={section} />;
            case 'image':
                return <ImageSection key={section.id} section={section} />;
            case 'cta':
                return <CTASection key={section.id} section={section} />;
            case 'features':
                return <FeaturesSection key={section.id} section={section} />;
            case 'stats':
                return <StatsSection key={section.id} section={section} />;
            case 'custom':
                return <CustomSection key={section.id} section={section} />;
            case 'spacer':
                return <SpacerSection key={section.id} section={section} />;
            case 'divider':
                return <DividerSection key={section.id} section={section} />;
            case 'video':
                return <VideoSection key={section.id} section={section} />;
            case 'newsletter':
                return <NewsletterSection key={section.id} section={section} />;
            case 'social':
                return <SocialSection key={section.id} section={section} />;
            default:
                return <PlaceholderSection key={section.id} section={section} />;
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="spinner" style={{
                    border: '4px solid #f3f3f3',
                    borderTop: '4px solid #1976d2',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Page Not Found</h1>
                <p style={{ color: '#666', fontSize: '1.1rem' }}>{error}</p>
            </div>
        );
    }

    if (!page) return null;

    return (
        <>
            <Helmet>
                <title>{page.metaTitle || page.title}</title>
                <meta name="description" content={page.metaDescription || ''} />
                <style>{DYNAMIC_PAGE_STYLES}</style>
            </Helmet>

            <div>
                {page.sections
                    .sort((a, b) => a.order - b.order)
                    .map(section => renderSection(section))}
            </div>
        </>
    );
};

export default DynamicPage;
