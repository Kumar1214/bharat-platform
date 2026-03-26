import React, { useState, useEffect } from 'react';
import BannerSlider from './BannerSlider';
import ModernBannerSlider from './ModernBannerSlider';

/**
 * CMSSections Component
 * Fetches and renders dynamic sections for a given page slug.
 * Used to make "system" pages CMS-aware.
 */
const CMSSections = ({ slug, fallbackPlacement, showFallback = true }) => {
    const [pageData, setPageData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPageContent = async () => {
            try {
                const res = await fetch(`/api/pages/${slug}`);
                if (res.ok) {
                    const data = await res.json();
                    setPageData(data);
                }
            } catch (error) {
                console.error(`CMSSections: Failed to fetch content for ${slug}`, error);
            } finally {
                setLoading(false);
            }
        };
        fetchPageContent();
    }, [slug]);

    if (loading) return null;

    if (!pageData || !pageData.sections || pageData.sections.length === 0) {
        if (!showFallback) return null;
        // Default fallbacks for system pages
        if (fallbackPlacement === 'home') return <ModernBannerSlider placement="home" />;
        return <BannerSlider placement={fallbackPlacement || slug} />;
    }

    return (
        <div className="cms-dynamic-sections">
            {pageData.sections
                .sort((a, b) => a.order - b.order)
                .map(section => renderSection(section))}
        </div>
    );
};

const renderSection = (section) => {
    switch (section.type) {
        case 'hero':
            return <HeroSection key={section.id} section={section} />;
        case 'text':
            return <TextSection key={section.id} section={section} />;
        case 'cta':
            return <CTASection key={section.id} section={section} />;
        case 'features':
            return <FeaturesSection key={section.id} section={section} />;
        case 'stats':
            return <StatsSection key={section.id} section={section} />;
        case 'image':
            return <ImageSection key={section.id} section={section} />;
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
            return null;
    }
};

// --- Section Components ---

const SpacerSection = ({ section }) => (
    <div style={{ height: section.config.height || '50px', backgroundColor: section.config.backgroundColor || 'transparent' }}></div>
);

const DividerSection = ({ section }) => (
    <div className="container mx-auto px-4">
        <hr style={{
            border: 'none',
            borderTop: `${section.config.thickness || '1px'} ${section.config.style || 'solid'} ${section.config.color || '#E5E7EB'}`,
            margin: `${section.config.margin || '40px'} 0`
        }} />
    </div>
);

const VideoSection = ({ section }) => (
    <div className="container mx-auto px-4 py-8">
        <div className="relative overflow-hidden pt-[56.25%] rounded-2xl shadow-xl">
            <iframe
                className="absolute top-0 left-0 w-full h-full"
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
    <div className="py-20" style={{ backgroundColor: section.config.backgroundColor || '#F3F4F6' }}>
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">{section.content.heading}</h2>
            <p className="text-gray-600 mb-8 max-w-xl mx-auto">{section.content.subheading}</p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="Enter your email" className="flex-1 px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <button className="bg-orange-600 text-white px-8 py-4 rounded-full font-bold hover:bg-orange-700 transition-colors">
                    {section.content.buttonText || 'Subscribe'}
                </button>
            </form>
        </div>
    </div>
);

const SocialSection = ({ section }) => (
    <div className="container mx-auto px-4 py-12 text-center">
        <h3 className="text-xl font-bold mb-6">{section.content.heading || 'Connect with Us'}</h3>
        <div className="flex justify-center gap-6">
            {section.content.links?.map((link, idx) => (
                <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer"
                    className="p-4 rounded-full bg-white shadow hover:shadow-lg transition-all hover:-translate-y-1"
                    style={{ color: section.config.iconColor || '#1F5B6B' }}>
                    <div style={{ fontSize: '24px' }}>{link.icon}</div>
                </a>
            ))}
        </div>
    </div>
);

const HeroSection = ({ section }) => (
    <div className="relative w-full overflow-hidden flex items-center justify-center text-center text-white"
        style={{ minHeight: section.config.height || '500px' }}>
        <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
            style={{ backgroundImage: `url(${section.content.backgroundImage || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1920&q=80'})` }}>
            {section.config.overlay && (
                <div className="absolute inset-0 bg-black/50" style={{ opacity: section.config.overlayOpacity || 0.5 }}></div>
            )}
        </div>
        <div className="relative container mx-auto px-4 z-10 py-20">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight drop-shadow-md">
                {section.content.heading}
            </h1>
            <p className="text-lg md:text-2xl opacity-90 mb-10 max-w-3xl mx-auto leading-relaxed drop-shadow-sm">
                {section.content.subheading}
            </p>
            {section.content.ctaText && (
                <a href={section.content.ctaLink || '#'}
                    className="inline-block bg-orange-600 hover:bg-orange-700 text-white px-10 py-4 rounded-full font-bold text-lg shadow-2xl transition-all hover:-translate-y-1 active:scale-95">
                    {section.content.ctaText}
                </a>
            )}
        </div>
    </div>
);

const TextSection = ({ section }) => (
    <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto prose prose-lg"
            style={{
                textAlign: section.config.textAlign || 'left',
                fontSize: section.config.fontSize || '18px'
            }}
            dangerouslySetInnerHTML={{ __html: section.content.content }}
        />
    </div>
);

const CTASection = ({ section }) => (
    <div className="bg-gray-100 py-20">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">{section.content.heading}</h2>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">{section.content.description}</p>
            <a href={section.content.buttonLink}>
                <button className="px-10 py-4 text-white font-bold rounded-full shadow-lg transition-transform hover:scale-105"
                    style={{ backgroundColor: section.config.buttonColor || '#1976d2' }}>
                    {section.content.buttonText}
                </button>
            </a>
        </div>
    </div>
);

const FeaturesSection = ({ section }) => (
    <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {section.content.items?.map((item, idx) => (
                <div key={idx} className="text-center p-8 rounded-2xl bg-white shadow-xl hover:shadow-2xl transition-shadow">
                    <div className="text-5xl mb-6" style={{ fontSize: section.config.iconSize || '48px' }}>
                        {item.icon}
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{item.description}</p>
                </div>
            ))}
        </div>
    </div>
);

const StatsSection = ({ section }) => (
    <div className="bg-orange-600 text-white py-20">
        <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {section.content.items?.map((item, idx) => (
                    <div key={idx} className="text-center">
                        <div className="text-4xl md:text-6xl font-black mb-2">{item.value}</div>
                        <div className="text-lg opacity-80 uppercase tracking-widest">{item.label}</div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const ImageSection = ({ section }) => (
    <div className="container mx-auto px-4 py-12 text-center">
        {section.content.src && (
            <div className="inline-block relative rounded-2xl overflow-hidden shadow-2xl">
                <img src={section.content.src}
                    alt={section.config.alt || ''}
                    className="max-w-full h-auto"
                    style={{ width: section.config.width || '100%' }} />
                {section.content.caption && (
                    <div className="p-4 bg-gray-50 text-gray-500 italic text-sm border-t">{section.content.caption}</div>
                )}
            </div>
        )}
    </div>
);

export default CMSSections;
