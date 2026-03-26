import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, AlertCircle, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import { contentService } from '../services/api';

const ExamRunner = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({}); // { questionId: selectedOptionIndex }
    const [timeLeft, setTimeLeft] = useState(0);
    const [isStarted, setIsStarted] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [result, setResult] = useState(null); // Server response after submit
    const [startTime, setStartTime] = useState(null);

    // Save exam progress to localStorage
    useEffect(() => {
        if (exam && !result && isStarted && !isFinished) { // Only save if exam is active and not finished
            const sessionData = {
                examId: exam.id,
                currentQuestion,
                answers,
                timeLeft,
                timestamp: Date.now()
            };
            localStorage.setItem(`exam_session_${exam.id}`, JSON.stringify(sessionData));
        }
    }, [currentQuestion, answers, timeLeft, exam, result, isStarted, isFinished]);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                setLoading(true);
                const response = await contentService.getExamById(id);
                const data = response.data?.data || response.data;

                if (data && data.questions) {
                    setExam(data);

                    // Load saved progress if exists
                    const savedSession = localStorage.getItem(`exam_session_${data.id}`);
                    if (savedSession) {
                        try {
                            const parsedSession = JSON.parse(savedSession);
                            // Only load if it's less than 24 hours old and matches current exam
                            if (Date.now() - parsedSession.timestamp < 24 * 60 * 60 * 1000 && parsedSession.examId === data.id) {
                                setCurrentQuestion(parsedSession.currentQuestion || 0);
                                setAnswers(parsedSession.answers || {});
                                setTimeLeft(parsedSession.timeLeft || (data.duration || 30) * 60);
                                setIsStarted(true); // Automatically resume if session found
                                toast.success('Resuming exam from saved progress!');
                            } else {
                                localStorage.removeItem(`exam_session_${data.id}`);
                                setTimeLeft((data.duration || 30) * 60);
                            }
                        } catch (e) {
                            console.error('Failed to parse saved exam session', e);
                            localStorage.removeItem(`exam_session_${data.id}`); // Clear corrupted session
                            setTimeLeft((data.duration || 30) * 60);
                        }
                    } else {
                        setTimeLeft((data.duration || 30) * 60);
                    }

                    if (data.questions.length === 0) {
                        setError('This exam has no questions yet.');
                    }
                } else {
                    setError('Exam not found.');
                }
            } catch (err) {
                console.error('Failed to load exam:', err);
                setError(err.response?.data?.message || 'Failed to load exam. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchExam();
    }, [id]);

    // Submit handler (memoized so timer effect can call it)
    const handleSubmit = useCallback(async () => {
        if (isFinished || submitting || !exam) return;
        setSubmitting(true);

        const timeTaken = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;

        // Build answers array for server-side scoring
        const answersPayload = (exam.questions || []).map(q => ({
            questionId: q.id,
            selectedOption: answers[q.id] !== undefined ? answers[q.id] : null
        }));

        try {
            const response = await contentService.submitExamResult(id, {
                answers: answersPayload,
                timeTaken
            });

            const resultData = response.data?.data || response.data;
            setResult(resultData);
            setIsFinished(true);
            localStorage.removeItem(`exam_session_${id}`); // Clear saved session on successful submission

            if (resultData.passed) {
                toast.success('Congratulations! You passed the exam! 🎉');
            } else {
                toast('Exam submitted. Better luck next time!', { icon: '📋' });
            }
        } catch (err) {
            console.error('Failed to submit exam:', err);
            toast.error(err.response?.data?.message || 'Failed to submit exam. Please try again.');
            setSubmitting(false);
        }
    }, [exam, answers, id, isFinished, submitting, startTime]);

    // Timer Logic
    useEffect(() => {
        let timer;
        if (isStarted && !isFinished && timeLeft > 0) {
            timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isStarted && !isFinished) {
            toast('Time is up! Submitting your exam...', { icon: '⏰' });
            handleSubmit();
        }
        return () => clearInterval(timer);
    }, [isStarted, isFinished, timeLeft, handleSubmit]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleOptionSelect = (questionId, optionIndex) => {
        if (isFinished) return;
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleStartExam = () => {
        setIsStarted(true);
        setStartTime(Date.now());
    };

    // Certificate generation
    const handleDownloadCertificate = () => {
        const certificateHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Certificate - ${exam.title}</title>
                <style>
                    body {
                        font-family: 'Georgia', serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        margin: 0;
                        background: #f5f5f5;
                    }
                    .certificate {
                        width: 800px;
                        padding: 60px;
                        background: white;
                        border: 20px solid #FF6B35;
                        box-shadow: 0 0 30px rgba(0,0,0,0.1);
                    }
                    .header { text-align: center; margin-bottom: 40px; }
                    .logo { font-size: 48px; margin-bottom: 10px; }
                    .title {
                        font-size: 36px;
                        color: #FF6B35;
                        margin: 20px 0;
                        text-transform: uppercase;
                        letter-spacing: 3px;
                    }
                    .subtitle { font-size: 18px; color: #666; }
                    .content { text-align: center; margin: 40px 0; }
                    .recipient {
                        font-size: 32px;
                        color: #333;
                        margin: 30px 0;
                        font-weight: bold;
                    }
                    .description {
                        font-size: 18px;
                        line-height: 1.8;
                        color: #555;
                        margin: 20px 0;
                    }
                    .exam-title {
                        font-size: 24px;
                        color: #FF6B35;
                        font-weight: bold;
                        margin: 20px 0;
                    }
                    .score {
                        font-size: 28px;
                        color: #059669;
                        font-weight: bold;
                        margin: 20px 0;
                    }
                    .footer {
                        display: flex;
                        justify-content: space-between;
                        margin-top: 60px;
                        padding-top: 30px;
                        border-top: 2px solid #ddd;
                    }
                    .signature { text-align: center; }
                    .signature-line {
                        border-top: 2px solid #333;
                        width: 200px;
                        margin: 10px auto;
                    }
                    .date { color: #666; font-size: 14px; }
                    @media print {
                        body { background: white; }
                        .certificate { border: 15px solid #FF6B35; box-shadow: none; }
                    }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <div class="header">
                        <div class="logo">☀️</div>
                        <h1 style="margin: 0; font-size: 42px; color: #FF6B35;">Gaugyan</h1>
                        <p class="subtitle">Ancient Wisdom for Modern Living</p>
                    </div>
                    
                    <div class="title">Certificate of Achievement</div>
                    
                    <div class="content">
                        <p class="description">This is to certify that</p>
                        <div class="recipient">${localStorage.getItem('userName') || 'Student'}</div>
                        <p class="description">has successfully completed</p>
                        <div class="exam-title">${exam.title}</div>
                        <p class="description">with a score of</p>
                        <div class="score">${result ? result.percentage.toFixed(0) : 0}%</div>
                    </div>
                    
                    <div class="footer">
                        <div class="signature">
                            <div class="signature-line"></div>
                            <p style="margin: 5px 0; font-weight: bold;">Authorized Signature</p>
                            <p class="date">Gaugyan Platform</p>
                        </div>
                        <div class="signature">
                            <div class="signature-line"></div>
                            <p style="margin: 5px 0; font-weight: bold;">Date of Issue</p>
                            <p class="date">${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        </div>
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                    }
                </script>
            </body>
            </html>
        `;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(certificateHTML);
        printWindow.document.close();
    };

    // ------- RENDER STATES -------

    if (loading) return <div className="container mt-lg p-8 text-center">Loading exam...</div>;

    if (error || !exam) return (
        <div className="container mt-lg p-8 text-center">
            <h2>{error || 'Exam Not Found'}</h2>
            <Button onClick={() => navigate('/exams')} variant="secondary" style={{ marginTop: '1rem' }}>Back to Exams</Button>
        </div>
    );

    if (!exam.questions || exam.questions.length === 0) return (
        <div className="container mt-lg p-8 text-center">
            <h2>This exam has no questions yet.</h2>
            <Button onClick={() => navigate('/exams')} variant="secondary" style={{ marginTop: '1rem' }}>Back to Exams</Button>
        </div>
    );

    // Pre-start screen
    if (!isStarted) {
        return (
            <div className="container mt-lg" style={{ maxWidth: '800px', textAlign: 'center', padding: '4rem 0' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-md)' }}>{exam.title}</h1>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={24} /> {exam.duration} Minutes
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertCircle size={24} /> {exam.questions.length} Questions
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Award size={24} /> Passing: {exam.passingMarks || exam.passingScore || 40}%
                    </div>
                </div>

                <div className="card" style={{ padding: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)', textAlign: 'left' }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Instructions:</h3>
                    <ul style={{ paddingLeft: '20px', lineHeight: 1.8 }}>
                        <li>The timer will start immediately after you click "Start Exam".</li>
                        <li>You cannot pause the exam once started.</li>
                        <li>Answers will be revealed only after you submit.</li>
                        <li>Ensure you have a stable internet connection.</li>
                        <li>Do not refresh the page during the exam.</li>
                    </ul>
                </div>

                <Button onClick={handleStartExam} style={{ fontSize: '1.2rem', padding: '12px 24px' }}>Start Exam Now</Button>
            </div>
        );
    }

    // Results screen (after submit)
    if (isFinished && result) {
        const passed = result.passed || result.status === 'passed';

        return (
            <div className="container mt-lg" style={{ maxWidth: '600px', textAlign: 'center', padding: '4rem 0' }}>
                <div style={{ fontSize: '5rem', marginBottom: 'var(--spacing-md)' }}>
                    {passed ? '🎉' : '😔'}
                </div>
                <h2 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)', color: passed ? '#059669' : '#DC2626' }}>
                    {passed ? 'Congratulations! You Passed' : 'Better Luck Next Time'}
                </h2>
                <p style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-xl)' }}>
                    You scored <span style={{ fontWeight: 700 }}>{(result.percentage || 0).toFixed(0)}%</span>
                    {' '}({result.score}/{result.totalPoints} marks)
                </p>

                <div className="card" style={{ padding: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
                        <span>Total Questions:</span>
                        <strong>{exam.questions.length}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
                        <span>Correct Answers:</span>
                        <strong>{result.answers ? result.answers.filter(a => a.isCorrect).length : 0}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
                        <span>Score:</span>
                        <strong>{result.score} / {result.totalPoints}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Passing Score:</span>
                        <strong>{exam.passingMarks || exam.passingScore || 40}%</strong>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button variant="secondary" onClick={() => navigate('/exams')}>Back to Exams</Button>
                    {passed && (
                        <Button onClick={handleDownloadCertificate} style={{ backgroundColor: '#059669' }}>
                            Download Certificate
                        </Button>
                    )}
                    <Button onClick={() => window.location.reload()}>Retake Exam</Button>
                </div>
            </div>
        );
    }

    // Active exam screen
    const question = exam.questions[currentQuestion];
    const answeredCount = Object.keys(answers).length;

    return (
        <div className="container mt-lg" style={{ maxWidth: '900px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xl)', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem' }}>{exam.title}</h2>
                    <span style={{ color: 'var(--color-text-muted)' }}>
                        Question {currentQuestion + 1} of {exam.questions.length}
                        {' '} · Answered: {answeredCount}/{exam.questions.length}
                    </span>
                </div>
                <div style={{
                    padding: '10px 20px',
                    backgroundColor: timeLeft < 60 ? '#FEE2E2' : '#EFF6FF',
                    color: timeLeft < 60 ? '#DC2626' : '#1D4ED8',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    <Clock size={20} />
                    {formatTime(timeLeft)}
                </div>
            </div>

            {/* Question Card */}
            <div className="card" style={{ padding: 'var(--spacing-2xl)', marginBottom: 'var(--spacing-xl)' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-xl)', lineHeight: 1.5 }}>
                    {question.text}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {(question.options || []).map((option, idx) => {
                        const isSelected = answers[question.id] === idx;

                        return (
                            <div
                                key={idx}
                                onClick={() => handleOptionSelect(question.id, idx)}
                                style={{
                                    padding: '16px 20px',
                                    border: isSelected ? '2px solid var(--color-primary)' : '1px solid #E5E7EB',
                                    backgroundColor: isSelected ? '#FFF7ED' : 'white',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px'
                                }}
                            >
                                <div style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '50%',
                                    border: isSelected ? '6px solid var(--color-primary)' : '2px solid #D1D5DB',
                                    backgroundColor: 'white',
                                    flexShrink: 0
                                }}></div>
                                <span style={{ fontSize: '1.05rem' }}>{option}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Question Navigator */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: 'var(--spacing-lg)' }}>
                {exam.questions.map((q, idx) => (
                    <div
                        key={q.id}
                        onClick={() => setCurrentQuestion(idx)}
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: idx === currentQuestion ? '2px solid var(--color-primary)' : '1px solid #E5E7EB',
                            backgroundColor: answers[q.id] !== undefined ? '#059669' : (idx === currentQuestion ? '#FFF7ED' : 'white'),
                            color: answers[q.id] !== undefined ? 'white' : '#374151'
                        }}
                    >
                        {idx + 1}
                    </div>
                ))}
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button
                    variant="secondary"
                    onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestion === 0}
                >
                    Previous
                </Button>

                {currentQuestion === exam.questions.length - 1 ? (
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        style={{ backgroundColor: '#059669' }}
                    >
                        {submitting ? 'Submitting...' : 'Submit Exam'}
                    </Button>
                ) : (
                    <Button onClick={() => setCurrentQuestion(prev => Math.min(exam.questions.length - 1, prev + 1))}>
                        Next Question
                    </Button>
                )}
            </div>
        </div>
    );
};

export default ExamRunner;
