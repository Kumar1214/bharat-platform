import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowLeft, CreditCard, Wallet } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext.jsx';
import { contentService, settingsService } from '../services/api';
import toast from 'react-hot-toast';

const CourseCheckout = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { currentUser, enrollCourse, isEnrolled } = useAuth();
    const [enrolling, setEnrolling] = useState(false);
    const [enrolled, setEnrolled] = useState(false);
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('razorpay');
    const [razorpayKey, setRazorpayKey] = useState('');
    const [loadingRazorpayKey, setLoadingRazorpayKey] = useState(true);

    // Redirect if not logged in
    useEffect(() => {
        if (!currentUser && !loading && !course) { // Only if not loading course initially? No, check user first.
            // Actually loading state refers to course loading.
        }
        if (!currentUser) {
            navigate(`/login?returnUrl=/course-checkout/${courseId}`);
        }
    }, [currentUser, navigate, courseId]);

    // Check enrollment status
    useEffect(() => {
        if (currentUser && isEnrolled(courseId) && !enrolled) {
            navigate(`/courses/${courseId}/learn`);
        }
    }, [currentUser, isEnrolled, courseId, navigate, enrolled]);

    // Fetch Course
    useEffect(() => {
        const fetchCourse = async () => {
            try {
                setLoading(true);
                const response = await contentService.getCourseById(courseId);
                const data = response.data.data || response.data;
                setCourse(data);
            } catch (err) {
                console.error("Error fetching course:", err);
                setError("Course not found or failed to load.");
            } finally {
                setLoading(false);
            }
        };

        // Fetch Razorpay key
        const fetchPaymentSettings = async () => {
            try {
                const response = await settingsService.getSettings('payment');
                if (response.data?.settings?.razorpayKeyId) {
                    setRazorpayKey(response.data.settings.razorpayKeyId);
                }
            } catch (err) {
                console.error("Error fetching payment settings:", err);
            } finally {
                setLoadingRazorpayKey(false);
            }
        };

        if (courseId) {
            fetchCourse();
            fetchPaymentSettings();
        }
    }, [courseId]);


    const handleConfirmEnrollment = async () => {
        if (!course) return;
        setEnrolling(true);

        try {
            // For COD, directly enroll; for Razorpay, process payment
            if (paymentMethod === 'cod') {
                // Create COD order
                await contentService.createOrder({
                    items: [{
                        courseId: parseInt(courseId),
                        title: course.title,
                        price: course.price || 0,
                        image: course.image
                    }],
                    paymentMethod: 'cod',
                    paymentStatus: 'pending',
                    status: 'cod_confirmed'
                });
                await enrollCourse(parseInt(courseId));
                setEnrolled(true);
                toast.success('Order placed! You will pay when the course starts.');
            } else {
                // Process Razorpay payment
                await handleRazorpayPayment();
            }
        } catch (err) {
            console.error(err);
            toast.error(err.message || "Failed to enroll");
        } finally {
            setEnrolling(false);
        }
    };

    const handleRazorpayPayment = async () => {
        try {
            // Create order on backend
            const orderResponse = await contentService.createOrder({
                items: [{
                    courseId: parseInt(courseId),
                    title: course.title,
                    price: course.price || 0,
                    image: course.image
                }],
                paymentMethod: 'razorpay',
                paymentStatus: 'pending'
            });

            const orderData = orderResponse.data;
            const amount = course.price || 0;

            // Initialize Razorpay
            // @ts-ignore - Razorpay is loaded via script tag in index.html
            const Razorpay = window.Razorpay;

            if (!Razorpay) {
                toast.error('Payment gateway not loaded. Please refresh and try again.');
                return;
            }

            const options = {
                key: razorpayKey,
                amount: amount * 100, // Razorpay expects paise
                currency: 'INR',
                name: 'Gaugyan',
                description: `Course: ${course.title}`,
                order_id: orderData.razorpayOrderId || orderData.orderId,
                handler: async (response) => {
                    try {
                        // Verify payment
                        await contentService.verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            orderId: orderData.id || orderData.orderId
                        });

                        // Enroll in course
                        await enrollCourse(parseInt(courseId));
                        setEnrolled(true);
                        toast.success('Payment successful! You are now enrolled.');
                    } catch (err) {
                        console.error('Payment verification failed:', err);
                        toast.error('Payment verification failed. Please contact support.');
                    }
                },
                prefill: {
                    name: currentUser?.name || '',
                    email: currentUser?.email || '',
                    contact: currentUser?.phone || ''
                },
                theme: {
                    color: '#0c2d50'
                }
            };

            const rzp = new Razorpay(options);
            rzp.open();

            rzp.on('payment.failed', (response) => {
                toast.error(`Payment failed: ${response.error.description}`);
            });
        } catch (err) {
            console.error('Payment error:', err);
            toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
        }
    };

    if (loading) {
        return <div className="container mt-lg">Loading checkout details...</div>;
    }

    if (error || !course) {
        return (
            <div className="container mt-lg">
                <h2>{error || 'Course not found'}</h2>
                <Button onClick={() => navigate('/courses')}>Browse Courses</Button>
            </div>
        );
    }

    if (enrolled) {
        return (
            <div className="container mt-lg" style={{ maxWidth: '600px', textAlign: 'center' }}>
                <div style={{
                    padding: 'var(--spacing-2xl)',
                    backgroundColor: '#F0FDF4',
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: 'var(--spacing-xl)'
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        backgroundColor: '#10B981',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto var(--spacing-lg)'
                    }}>
                        <CheckCircle size={48} color="white" />
                    </div>
                    <h1 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-md)', color: '#065F46' }}>
                        Enrollment Successful!
                    </h1>
                    <p style={{ fontSize: '1.1rem', color: '#047857', marginBottom: 'var(--spacing-xl)' }}>
                        You've been successfully enrolled in <strong>{course.title}</strong>
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center' }}>
                        <Button onClick={() => navigate(`/courses/${courseId}/learn`)}>
                            Start Learning
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => navigate('/user-dashboard')}
                            style={{ backgroundColor: 'white', color: 'var(--color-primary)', border: '1px solid var(--color-primary)' }}
                        >
                            Go to My Courses
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-lg" style={{ maxWidth: '800px' }}>
            <button
                onClick={() => navigate(`/courses/${courseId}`)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    marginBottom: 'var(--spacing-lg)',
                    fontSize: '1rem'
                }}
            >
                <ArrowLeft size={20} /> Back to Course
            </button>

            <h1 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-xl)' }}>Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-2xl)' }}>
                {/* Course Summary */}
                <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-lg)' }}>Course Summary</h2>
                    <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
                        <img
                            src={course.image || 'https://via.placeholder.com/400x225?text=Course'}
                            alt={course.title}
                            style={{
                                width: '100%',
                                aspectRatio: '16/9',
                                objectFit: 'cover',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--spacing-md)'
                            }}
                        />
                        <h3 style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-sm)' }}>{course.title}</h3>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)' }}>
                            by {course.instructor || course.instructorName || 'Instructor'}
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--spacing-lg)', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                            <span>⏱️ {course.duration || 'N/A'}</span>
                            <span>📚 {course.lectures ? course.lectures.length || course.lectures : 0} lectures</span>
                            <span>📊 {course.level || 'All Levels'}</span>
                        </div>
                    </div>
                </div>

                {/* Payment Summary */}
                <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-lg)' }}>Order Summary</h2>
                    <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 'var(--spacing-md)',
                            paddingBottom: 'var(--spacing-md)',
                            borderBottom: '1px solid #E5E7EB'
                        }}>
                            <span>Course Price</span>
                            <span style={{ fontWeight: 600 }}>
                                {course.price === 0 || !course.price ? 'FREE' : `₹${course.price}`}
                            </span>
                        </div>

                        {course.originalPrice && course.price > 0 && (
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginBottom: 'var(--spacing-md)',
                                color: '#10B981'
                            }}>
                                <span>Discount</span>
                                <span>-₹{course.originalPrice - course.price}</span>
                            </div>
                        )}

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginTop: 'var(--spacing-md)',
                            paddingTop: 'var(--spacing-md)',
                            borderTop: '2px solid #E5E7EB',
                            fontSize: '1.3rem',
                            fontWeight: 700
                        }}>
                            <span>Total</span>
                            <span style={{ color: course.price === 0 || !course.price ? '#10B981' : 'var(--color-primary)' }}>
                                {course.price === 0 || !course.price ? 'FREE' : `₹${course.price}`}
                            </span>
                        </div>

                        <div style={{ marginTop: 'var(--spacing-xl)' }}>
                            {(course.price === 0 || !course.price) ? (
                                <>
                                    <Button
                                        fullWidth
                                        onClick={handleConfirmEnrollment}
                                        disabled={enrolling}
                                        style={{ marginBottom: 'var(--spacing-md)' }}
                                    >
                                        {enrolling ? 'Enrolling...' : 'Confirm Free Enrollment'}
                                    </Button>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                                        By enrolling, you agree to our Terms of Service and Privacy Policy
                                    </p>
                                </>
                            ) : (
                                <>
                                    {/* Payment Method Selection */}
                                    <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>
                                            Select Payment Method
                                        </h4>

                                        {/* Razorpay Option */}
                                        <label style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: 'var(--spacing-md)',
                                            border: paymentMethod === 'razorpay' ? '2px solid #0c2d50' : '1px solid #E5E7EB',
                                            borderRadius: 'var(--radius-md)',
                                            cursor: 'pointer',
                                            marginBottom: 'var(--spacing-sm)'
                                        }}>
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="razorpay"
                                                checked={paymentMethod === 'razorpay'}
                                                onChange={() => setPaymentMethod('razorpay')}
                                            />
                                            <CreditCard size={20} />
                                            <div>
                                                <div style={{ fontWeight: 500 }}>Online Payment (Razorpay)</div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Credit/Debit Card, UPI, Net Banking</div>
                                            </div>
                                        </label>

                                        {/* COD Option */}
                                        <label style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: 'var(--spacing-md)',
                                            border: paymentMethod === 'cod' ? '2px solid #0c2d50' : '1px solid #E5E7EB',
                                            borderRadius: 'var(--radius-md)',
                                            cursor: 'pointer'
                                        }}>
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="cod"
                                                checked={paymentMethod === 'cod'}
                                                onChange={() => setPaymentMethod('cod')}
                                            />
                                            <Wallet size={20} />
                                            <div>
                                                <div style={{ fontWeight: 500 }}>Cash on Delivery</div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Pay when course starts</div>
                                            </div>
                                        </label>
                                    </div>

                                    <Button
                                        fullWidth
                                        onClick={handleConfirmEnrollment}
                                        disabled={enrolling || loadingRazorpayKey}
                                        style={{ marginBottom: 'var(--spacing-md)' }}
                                    >
                                        {enrolling
                                            ? 'Processing...'
                                            : paymentMethod === 'cod'
                                                ? 'Confirm Order (COD)'
                                                : `Pay ₹${course.price} & Enroll`
                                        }
                                    </Button>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                                        By enrolling, you agree to our Terms of Service and Privacy Policy
                                    </p>
                                </>
                            )}
                        </div>

                        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', backgroundColor: '#F9FAFB', borderRadius: 'var(--radius-md)' }}>
                            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>
                                What you'll get:
                            </h4>
                            <ul style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', paddingLeft: '20px' }}>
                                <li>Full lifetime access</li>
                                <li>Access on mobile and desktop</li>
                                <li>Certificate of completion</li>
                                <li>Direct instructor support</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseCheckout;
