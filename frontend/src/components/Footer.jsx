import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Send, Mail, Phone, MapPin, Youtube } from 'lucide-react';

const Footer = () => {
    const [socialLinks, setSocialLinks] = useState({});
    const [footerSettings, setFooterSettings] = useState({
        description: 'Empowering people with cow\'s multidimensional aspects.',
        contact: {
            email: 'info@bharat.com',
            phone: '+91 6367176883',
            address: 'Plot No-20, Bhairu Nagar, Hathoj, Kalwar Road, Jhotwara Jaipur-302012',
            gst: '08ABBFG3554F1ZK'
        }
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { settingsService } = await import('../services/api');
                const socialResponse = await settingsService.getSettings('social');
                if (socialResponse.data && socialResponse.data.settings) {
                    setSocialLinks(socialResponse.data.settings);
                }
                const footerResponse = await settingsService.getSettings('footer');
                if (footerResponse.data && footerResponse.data.settings) {
                    setFooterSettings(prev => ({ ...prev, ...footerResponse.data.settings }));
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
            }
        };
        fetchSettings();
    }, []);

    const socialIcons = {
        facebook: { icon: <Facebook size={20} />, url: 'https://www.facebook.com/p/Gau-Gyan-World-61561957117221/' },
        instagram: { icon: <Instagram size={20} />, url: 'https://www.instagram.com/bharatworld/' },
        youtube: { icon: <Youtube size={20} />, url: 'https://www.youtube.com/@GaugyanWorld' },
        twitter: { icon: <Twitter size={20} />, url: 'https://x.com/GaugyanWorld' },
        linkedin: { icon: <Linkedin size={20} />, url: '#' }
    };

    const SocialLink = ({ platform, data }) => (
        <a 
            href={data.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center text-white/90 hover:bg-white/20 hover:scale-110 transition-all"
        >
            {data.icon}
        </a>
    );

    const FooterColumn = ({ title, links }) => (
        <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">{title}</h4>
            <ul className="space-y-2.5">
                {links.map((link, index) => (
                    <li key={index}>
                        <Link 
                            to={link.url}
                            className="text-white/70 hover:text-orange-300 text-sm transition-colors"
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );

    return (
        <footer className="bg-slate-900 text-white pt-12 pb-6 mt-auto">
            <div className="container mx-auto px-4">
                {/* Top Section: Subscribe & Social */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/10">
                    {/* Brand & Subscribe */}
                    <div className="lg:col-span-1">
                        <div className="mb-4">
                            <h3 className="text-2xl font-bold">Bharat</h3>
                            <p className="text-xs opacity-70 font-medium">PRODUCTIONS LLP</p>
                        </div>
                        <p className="text-white/70 text-sm mb-4">
                            {footerSettings.description}
                        </p>
                        <h4 className="text-sm font-semibold mb-3">Subscribe</h4>
                        <p className="text-white/60 text-xs mb-3">Get 10% off your first order</p>
                        <div className="flex bg-white/10 rounded-lg p-1 max-w-xs">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="bg-transparent border-none text-white text-sm px-3 py-2 flex-1 outline-none placeholder:text-white/40"
                            />
                            <button className="bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-md transition-colors">
                                <Send size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Community */}
                    <div>
                        <h4 className="text-sm font-semibold mb-4 uppercase tracking-wide">Community</h4>
                        <p className="text-white/70 text-sm mb-4">
                            Connect with like-minded people passionate about Indian culture and wisdom.
                        </p>
                        <Link 
                            to="/community"
                            className="inline-block bg-white text-orange-600 px-5 py-2 rounded-full text-sm font-semibold hover:bg-orange-50 transition-colors mb-6"
                        >
                            Join Now
                        </Link>
                        <div className="flex gap-3">
                            {Object.entries(socialIcons).map(([platform, data]) => (
                                <SocialLink key={platform} platform={platform} data={data} />
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="md:col-span-2 lg:col-span-2 grid grid-cols-2 gap-6">
                        <FooterColumn title="Learning" links={[
                            { label: 'Courses', url: '/courses' },
                            { label: 'Exams', url: '/exams' },
                            { label: 'Quizzes', url: '/quizzes' },
                            { label: 'Knowledge Base', url: '/knowledgebase' }
                        ]} />
                        <FooterColumn title="Entertainment" links={[
                            { label: 'Music', url: '/music' },
                            { label: 'Podcasts', url: '/podcast' },
                            { label: 'Meditation', url: '/meditation' }
                        ]} />
                        <FooterColumn title="Resources" links={[
                            { label: 'Find Gaushalas', url: '/gaushala' },
                            { label: 'Shop Products', url: '/shop' },
                            { label: 'News & Updates', url: '/news' },
                            { label: 'Community', url: '/community' }
                        ]} />
                        <FooterColumn title="Company" links={[
                            { label: 'About Us', url: '/about' },
                            { label: 'Contact Us', url: '/contact' },
                            { label: 'Feedback', url: '/feedback' },
                            { label: 'Privacy Policy', url: '/privacy' },
                            { label: 'Terms & Conditions', url: '/terms' }
                        ]} />
                    </div>
                </div>

                {/* Middle Section: Contact Info */}
                <div className="py-8 border-b border-white/10">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Mail size={18} className="text-orange-400" />
                            </div>
                            <div>
                                <p className="text-xs text-white/50 uppercase tracking-wide mb-1">Email</p>
                                <a href={`mailto:${footerSettings.contact?.email}`} className="text-white/80 hover:text-white text-sm break-all">
                                    {footerSettings.contact?.email || 'info@bharat.com'}
                                </a>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Phone size={18} className="text-orange-400" />
                            </div>
                            <div>
                                <p className="text-xs text-white/50 uppercase tracking-wide mb-1">Phone</p>
                                <a href={`tel:${footerSettings.contact?.phone}`} className="text-white/80 hover:text-white text-sm">
                                    {footerSettings.contact?.phone || '+91 6367176883'}
                                </a>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <MapPin size={18} className="text-orange-400" />
                            </div>
                            <div>
                                <p className="text-xs text-white/50 uppercase tracking-wide mb-1">Address</p>
                                <p className="text-white/80 text-sm whitespace-pre-line">
                                    {footerSettings.contact?.address || 'Plot No-20, Bhairu Nagar, Hathoj,\nKalwar Road, Jhotwara Jaipur-302012'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4 text-white/60 text-sm">
                        <p>© {new Date().getFullYear()} Bharat. All rights reserved.</p>
                        {footerSettings.contact?.gst && (
                            <p className="bg-white/10 px-3 py-1 rounded text-xs">
                                GST: {footerSettings.contact.gst}
                            </p>
                        )}
                    </div>
                    <div className="flex gap-4 text-sm">
                        <Link to="/privacy" className="text-white/60 hover:text-white transition-colors">Privacy</Link>
                        <Link to="/terms" className="text-white/60 hover:text-white transition-colors">Terms</Link>
                        <Link to="/sitemap" className="text-white/60 hover:text-white transition-colors">Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
