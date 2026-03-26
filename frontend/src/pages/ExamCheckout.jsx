import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowLeft, CreditCard, Wallet } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext.jsx';
import { contentService, settingsService } from '../services/api';
import toast from 'react-hot-toast';

const ExamCheckout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [enrolling, setEnrolling] = useState(false);
    const [enrolled, setEnrolled] = useState(false);
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('razorpay');
    const [razorpayKey, setRazorpayKey] = useState('');

    // Redirect if not logged in
    useEffect(() => {
        if (!currentUser) {
            navigate(`/login?returnUrl=/checkout/exam/${id}`);
        }
    }, [currentUser, navigate, id]);

    // Fetch Exam
    useEffect(() => {
        const fetchExam = async () => {
            try {
                setLoading(true);
                const response = await contentService.getExamById(id);
                const data = response.data.data || response.data;
                setExam(data);
            } catch (err) {
                console.error("Error fetching exam:", err);
                setError("Exam not found or failed to load.");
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
            }
        };

        if (id) {
            fetchExam();
            fetchPaymentSettings();
        }
    }, [id]);


    const handleConfirmEnrollment = async () => {
        if (!exam) return;
        setEnrolling(true);

        try {
            if (paymentMethod === 'cod') {
                // COD - create order directly
                await contentService.createOrder({
                    items: [{
                        examId: parseInt(id),
                        title: exam.title,
                        price: exam.price || 0,
                        image: exam.image
                    }],
                    orderType: 'exam',
                    paymentMethod: 'cod',
                    paymentStatus: 'pending',
                    status: 'cod_confirmed'
                });
                setEnrolled(true);
                toast.success('Order placed! You will pay at the exam center.');
            } else {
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
            const orderResponse = await contentService.createOrder({
                items: [{
                    examId: parseInt(id),
                    title: exam.title,
                    price: exam.price || 0,
                    image: exam.image
                }],
                orderType: 'exam',
                paymentMethod: 'razorpay',
                paymentStatus: 'pending'
            });

            const orderData = orderResponse.data;
            const amount = exam.price || 0;

            // @ts-ignore
            const Razorpay = window.Razorpay;

            if (!Razorpay) {
                toast.error('Payment gateway not loaded.');
                return;
            }

            const options = {
                key: razorpayKey,
                amount: amount * 100,
                currency: 'INR',
                name: 'Gaugyan',
                description: `Exam: ${exam.title}`,
                order_id: orderData.razorpayOrderId || orderData.orderId,
                handler: async (response) => {
                    try {
                        await contentService.verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            orderId: orderData.id || orderData.orderId
                        });
                        setEnrolled(true);
                        toast.success('Payment successful! You are now registered.');
                    } catch (err) {
                        toast.error('Payment verification failed.');
                    }
                },
                prefill: {
                    name: currentUser?.name || '',
                    email: currentUser?.email || '',
                    contact: currentUser?.phone || ''
                },
                theme: { color: '#0c2d50' }
            };

            const rzp = new Razorpay(options);
            rzp.open();
        } catch (err) {
            console.error('Payment error:', err);
            toast.error(err.response?.data?.message || 'Payment failed.');
        }
    };

    if (loading) {
        return <div className="container mt-lg">Loading checkout details...</div>;
    }

    if (error || !exam) {
        return (
            <div className="container mt-lg">
                <h2>{error || 'Exam not found'}</h2>
                <Button onClick={() => navigate('/exams')}>Browse Exams</Button>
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
                        Registration Successful!
                    </h1>
                    <p style={{ fontSize: '1.1rem', color: '#047857', marginBottom: 'var(--spacing-xl)' }}>
                        You've been successfully registered for <strong>{exam.title}</strong>
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center' }}>
                        <Button onClick={() => navigate(`/exam/${id}/start`)}>
                            Start Exam
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => navigate('/user-dashboard')}
                            style={{ backgroundColor: 'white', color: 'var(--color-primary)', border: '1px solid var(--color-primary)' }}
                        >
                            Go to Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-lg" style={{ maxWidth: '800px' }}>
            <button
                onClick={() => navigate(`/exam/${id}`)}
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
                <ArrowLeft size={20} /> Back to Exam Details
            </button>

            <h1 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-xl)' }}>Exam Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-2xl)' }}>
                {/* Exam Summary */}
                <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-lg)' }}>Exam Summary</h2>
                    <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
                        <img
                            src={exam.image || 'https://via.placeholder.com/400x225?text=Exam'}
                            alt={exam.title}
                            style={{
                                width: '100%',
                                aspectRatio: '16/9',
                                objectFit: 'cover',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--spacing-md)'
                            }}
                        />
                        <h3 style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-sm)' }}>{exam.title}</h3>
                        <div style={{ display: 'flex', gap: 'var(--spacing-lg)', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                            <span>⏱️ {exam.duration || 'N/A'} mins</span>
                            <span>📝 {exam.totalMarks || 'N/A'} marks</span>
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
                            <span>Exam Fee</span>
                            <span style={{ fontWeight: 600 }}>
                                {exam.price === 0 || !exam.price ? 'FREE' : `₹${exam.price}`}
                            </span>
                        </div>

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
                            <span style={{ color: exam.price === 0 || !exam.price ? '#10B981' : 'var(--color-primary)' }}>
                                {exam.price === 0 || !exam.price ? 'FREE' : `₹${exam.price}`}
                            </span>
                        </div>

                        <div style={{ marginTop: 'var(--spacing-xl)' }}>
                            {(exam.price === 0 || !exam.price) ? (
                                <>
                                    <Button
                                        fullWidth
                                        onClick={handleConfirmEnrollment}
                                        disabled={enrolling}
                                        style={{ marginBottom: 'var(--spacing-md)' }}
                                    >
                                        {enrolling ? 'Registering...' : 'Confirm Registration'}
                                    </Button>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                                        By registering, you agree to our Terms of Service.
                                    </p>
                                </>
                            ) : (
                                <>
                                    {/* Payment Method Selection */}
                                    <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>
                                            Select Payment Method
                                        </h4>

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
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>Pay at exam center</div>
                                            </div>
                                        </label>
                                    </div>

                                    <Button
                                        fullWidth
                                        onClick={handleConfirmEnrollment}
                                        disabled={enrolling}
                                        style={{ marginBottom: 'var(--spacing-md)' }}
                                    >
                                        {enrolling
                                            ? 'Processing...'
                                            : paymentMethod === 'cod'
                                                ? 'Confirm Order (COD)'
                                                : `Pay ₹${exam.price} & Register`
                                        }
                                    </Button>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                                        By registering, you agree to our Terms of Service.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamCheckout;
