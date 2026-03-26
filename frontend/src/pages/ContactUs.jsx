import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import Input from '../components/Input';
import { contactService } from '../services/api';

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await contactService.submitContact(formData);
            setSubmitted(true);
            setFormData({ name: '', email: '', subject: '', message: '' });

            // Show success toast
            const toast = document.createElement('div');
            toast.className = 'toast-success';
            toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #10B981;
                color: white;
                padding: 16px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 9999;
                animation: slideIn 0.3s ease;
            `;
            toast.textContent = '✓ Thank you! Your message has been sent successfully.';
            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 4000);

            setTimeout(() => setSubmitted(false), 5000);
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'An error occurred. Please try again later.';
            setError(errorMsg);

            // Show error toast
            const toast = document.createElement('div');
            toast.className = 'toast-error';
            toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #EF4444;
                color: white;
                padding: 16px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 9999;
                animation: slideIn 0.3s ease;
            `;
            toast.textContent = '✗ ' + errorMsg;
            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            {/* Hero Section */}
            <div style={{
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                padding: '3rem 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>Get In Touch</h1>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>
                        We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                    </p>
                </div>
            </div>

            <div className="container mt-lg">
                <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 768 ? '2fr 1fr' : '1fr', gap: 'var(--spacing-2xl)' }}>

                    {/* Contact Form */}
                    <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
                        <h2 style={{ fontSize: '1.75rem', marginBottom: 'var(--spacing-lg)' }}>Send us a Message</h2>

                        {submitted && (
                            <div style={{
                                backgroundColor: '#D1FAE5',
                                color: '#065F46',
                                padding: 'var(--spacing-md)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--spacing-lg)'
                            }}>
                                Thank you! Your message has been sent successfully.
                            </div>
                        )}

                        {error && (
                            <div style={{
                                backgroundColor: '#FEE2E2',
                                color: '#991B1B',
                                padding: 'var(--spacing-md)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--spacing-lg)'
                            }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <Input
                                label="Your Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter your full name"
                            />

                            <Input
                                label="Email Address"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="your@email.com"
                            />

                            <Input
                                label="Subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                required
                                placeholder="What is this regarding?"
                            />

                            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                                <label style={{
                                    display: 'block',
                                    marginBottom: '8px',
                                    fontWeight: 500,
                                    color: 'var(--color-text-main)'
                                }}>
                                    Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="6"
                                    placeholder="Tell us more about your inquiry..."
                                    style={{
                                        width: '100%',
                                        padding: 'var(--spacing-sm)',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid #E5E7EB',
                                        fontSize: '1rem',
                                        fontFamily: 'inherit',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    overflow: 'hidden',
                                    position: 'relative',
                                    gap: '8px',
                                    padding: '12px 24px',
                                    backgroundColor: submitting ? '#F97316' : 'var(--color-primary)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    cursor: submitting ? 'not-allowed' : 'pointer',
                                    opacity: submitting ? 0.7 : 1,
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => !submitting && (e.currentTarget.style.backgroundColor = '#EA580C')}
                                onMouseLeave={(e) => !submitting && (e.currentTarget.style.backgroundColor = 'var(--color-primary)')}
                            >
                                {submitting ? (
                                    <>
                                        <div style={{
                                            width: '18px',
                                            height: '18px',
                                            border: '2px solid rgba(255,255,255,0.3)',
                                            borderTopColor: 'white',
                                            borderRadius: '50%',
                                            animation: 'spin 1s linear infinite'
                                        }} />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Contact Information */}
                    <div>
                        <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-lg)' }}>Contact Information</h3>

                            <div style={{ overflow: 'hidden', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
                                <div style={{ overflow: 'hidden', gap: 'var(--spacing-md)' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        backgroundColor: '#FFF7ED',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        flexShrink: 0
                                    }}>
                                        <Mail size={20} color="var(--color-primary)" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, marginBottom: '4px' }}>Email</div>
                                        <a href="mailto:support@bharat.com" style={{ color: 'var(--color-primary)' }}>
                                            info@bharat.com
                                        </a>
                                    </div>
                                </div>

                                <div style={{ overflow: 'hidden', gap: 'var(--spacing-md)' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        backgroundColor: '#FFF7ED',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        flexShrink: 0
                                    }}>
                                        <Phone size={20} color="var(--color-primary)" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, marginBottom: '4px' }}>Phone</div>
                                        <a href="tel:+911234567890" style={{ color: 'var(--color-primary)' }}>
                                            +91 6367176883
                                        </a>
                                    </div>
                                </div>

                                <div style={{ overflow: 'hidden', gap: 'var(--spacing-md)' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        backgroundColor: '#FFF7ED',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        flexShrink: 0
                                    }}>
                                        <MapPin size={20} color="var(--color-primary)" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, marginBottom: '4px' }}>Address</div>
                                        <p>
                                            <strong>Gaugyan Productions LLP</strong><br />
                                            Plot No-20, Bhairu Nagar, Hathoj,<br />
                                            Kalwar Road, Jhotwara Jaipur-302012<br />
                                            India
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Office Hours */}
                        <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-md)' }}>Office Hours</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <p><strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM</p>
                                <p><strong>Saturday:</strong> 10:00 AM - 4:00 PM</p>
                                <p><strong>Sunday:</strong> Closed</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Section */}
                <div style={{ marginTop: 'var(--spacing-3xl)', marginBottom: 'var(--spacing-3xl)' }}>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>Find Us</h2>
                    <div style={{
                        width: '100%',
                        height: '400px',
                        backgroundColor: '#F3F4F6',
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <iframe
                            width="100%"
                            height="100%"
                            style={{ border: 0, position: "absolute", top: 0, left: 0 }}
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3559.976406514986!2d75.70389231509736!3d26.92207098310925!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db39b7b5b5b5b%3A0x1234567890abcdef!2sGaugyan%20Productions%20LLP!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
                            title="Gaugyan Productions LLP Location Map"
                        ></iframe>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ContactUs;
