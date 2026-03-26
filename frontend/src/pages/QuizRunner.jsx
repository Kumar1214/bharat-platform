import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useLocalStorage from '../hooks/useLocalStorage';
import { CheckCircle, XCircle, Award, ArrowRight, Clock } from 'lucide-react';
import Button from '../components/Button';
import logo from '../assets/logo.png';
import { contentService } from '../services/api';

const QuizRunner = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [currentQuestion, setCurrentQuestion] = useLocalStorage(`quiz-pos-${id}`, 0);
    const [allAnswers, setAllAnswers] = useLocalStorage(`quiz-answers-${id}`, {}); // { questionId: selectedOptionIndex }
    const [showResult, setShowResult] = useLocalStorage(`quiz-done-${id}`, false);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [result, setResult] = useState(null); // Server response after submit
    const [startTime] = useState(Date.now());

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                setLoading(true);
                const response = await contentService.getQuizById(id);
                const data = response.data?.data || response.data;
                if (data && data.questions && data.questions.length > 0) {
                    setQuiz(data);
                } else if (data) {
                    setQuiz(data);
                    setError('This quiz has no questions yet.');
                } else {
                    setError('Quiz not found.');
                }
            } catch (err) {
                console.error('Failed to load quiz:', err);
                setError(err.response?.data?.message || 'Failed to load quiz. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [id]);

    // Restore answered state when navigating back to an already-answered question
    useEffect(() => {
        if (quiz && quiz.questions && quiz.questions[currentQuestion]) {
            const qId = quiz.questions[currentQuestion].id;
            if (allAnswers[qId] !== undefined) {
                setSelectedOption(allAnswers[qId]);
                setIsAnswered(true);
            } else {
                setSelectedOption(null);
                setIsAnswered(false);
            }
        }
    }, [currentQuestion, quiz, allAnswers]);

    if (loading) return <div className="container mt-lg text-center p-8">Loading Quiz...</div>;

    if (error || !quiz) return <div className="container mt-lg text-center p-8">{error || 'Quiz not found.'} <br /><Button variant="secondary" onClick={() => navigate('/quizzes')} style={{ marginTop: '1rem' }}>Back to Quizzes</Button></div>;

    if (!quiz.questions || quiz.questions.length === 0) return <div className="container mt-lg text-center p-8">This quiz has no questions yet. <br /><Button variant="secondary" onClick={() => navigate('/quizzes')} style={{ marginTop: '1rem' }}>Back to Quizzes</Button></div>;

    const handleOptionSelect = (idx) => {
        if (isAnswered) return;
        const qId = quiz.questions[currentQuestion].id;
        setSelectedOption(idx);
        setIsAnswered(true);
        setAllAnswers(prev => ({ ...prev, [qId]: idx }));
    };

    const handleNext = async () => {
        if (currentQuestion < quiz.questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
            // Reset will be handled by the useEffect above
        } else {
            // Last question — submit to server
            await handleSubmitQuiz();
        }
    };

    const handleSubmitQuiz = async () => {
        if (submitting) return;
        setSubmitting(true);

        const timeTaken = Math.floor((Date.now() - startTime) / 1000);

        // Build answers array for server-side scoring
        const answersPayload = (quiz.questions || []).map(q => ({
            questionId: q.id,
            selectedOption: allAnswers[q.id] !== undefined ? allAnswers[q.id] : null
        }));

        try {
            const response = await contentService.submitQuizResult(id, {
                answers: answersPayload,
                timeTaken
            });

            const resultData = response.data?.data || response.data;
            setResult(resultData);
            setShowResult(true);

            if (resultData.status === 'passed') {
                toast.success('Great job! You passed the quiz! 🎉');
            } else {
                toast('Quiz submitted!', { icon: '📋' });
            }
        } catch (err) {
            console.error('Failed to submit quiz:', err);
            toast.error(err.response?.data?.message || 'Failed to submit quiz. Please try again.');
            setSubmitting(false);
        }
    };

    if (showResult) {
        const percentage = result ? result.percentage : 0;
        const passed = result ? (result.status === 'passed') : false;
        const scoreDisplay = result ? `${result.score}/${result.totalPoints}` : '—';

        const handleDownloadCertificate = () => {
            const certificateHTML = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Certificate - ${quiz.title}</title>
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
                            border: 20px solid #F59E0B;
                            box-shadow: 0 0 30px rgba(0,0,0,0.1);
                        }
                        .header { text-align: center; margin-bottom: 40px; }
                        .logo { font-size: 48px; margin-bottom: 10px; }
                        .title {
                            font-size: 36px;
                            color: #F59E0B;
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
                        .quiz-title {
                            font-size: 24px;
                            color: #F59E0B;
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
                            .certificate { border: 15px solid #F59E0B; box-shadow: none; }
                        }
                    </style>
                </head>
                <body>
                    <div class="certificate">
                        <div class="header">
                            <h1 style="margin: 0; font-size: 42px; color: #F59E0B;">Gaugyan</h1>
                            <p class="subtitle">Ancient Wisdom for Modern Living</p>
                        </div>
                        
                        <div style="text-align: center; margin-bottom: 10px;">
                             <img src="${window.location.origin + logo}" style="width: 100px; height: auto;" />
                        </div>
                        <div class="title" style="text-align: center;">Certificate of Completion</div>
                        
                        <div class="content">
                            <p class="description">This is to certify that</p>
                            <div class="recipient">${localStorage.getItem('userName') || 'Student'}</div>
                            <p class="description">has successfully completed</p>
                            <div class="quiz-title">${quiz.title}</div>
                            <p class="description">with a score of</p>
                            <div class="score">${scoreDisplay} (${(percentage || 0).toFixed(0)}%)</div>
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

        return (
            <div className="container mt-lg" style={{ maxWidth: '600px', textAlign: 'center', padding: '4rem 0' }}>
                <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                    <Award size={80} color="#F59E0B" />
                </div>
                <h2 style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>Quiz Completed!</h2>
                <p style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-md)', color: 'var(--color-text-muted)' }}>
                    {passed ? 'Great job! You passed!' : 'Keep learning and try again!'}
                </p>
                <div style={{ fontSize: '4rem', fontWeight: 800, color: passed ? '#059669' : '#DC2626', marginBottom: 'var(--spacing-md)' }}>
                    {scoreDisplay}
                </div>
                <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
                    {(percentage || 0).toFixed(0)}% · Passing: {quiz.passingScore || quiz.passingMarks || 40}%
                </p>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button variant="secondary" onClick={() => navigate('/quizzes')}>Back to Quizzes</Button>
                    {passed && (
                        <Button onClick={handleDownloadCertificate} style={{ backgroundColor: '#059669' }}>
                            Download Certificate
                        </Button>
                    )}
                    <Button onClick={() => {
                        // Clear localStorage quiz state
                        localStorage.removeItem(`quiz-pos-${id}`);
                        localStorage.removeItem(`quiz-answers-${id}`);
                        localStorage.removeItem(`quiz-done-${id}`);
                        window.location.reload();
                    }}>Play Again</Button>
                </div>
            </div>
        );
    }

    const question = quiz.questions[currentQuestion];

    return (
        <div className="container mt-lg" style={{ maxWidth: '800px' }}>
            {/* Progress Bar */}
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                    <span>Question {currentQuestion + 1}/{quiz.questions.length}</span>
                    <span>Answered: {Object.keys(allAnswers).length}/{quiz.questions.length}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                        height: '100%',
                        width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%`,
                        backgroundColor: 'var(--color-primary)',
                        transition: 'width 0.3s ease'
                    }}></div>
                </div>
            </div>

            {/* Question Card */}
            <div className="card" style={{ padding: 'var(--spacing-2xl)', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-xl)', textAlign: 'center' }}>
                    {question.text}
                </h3>

                <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                    {(question.options || []).map((option, idx) => {
                        let backgroundColor = 'white';
                        let borderColor = '#E5E7EB';
                        let icon = null;

                        if (isAnswered) {
                            // Quiz mode: show correct/incorrect immediately after selecting
                            // Note: correctAnswer may not be available if secured by backend
                            // In that case, just show selection highlight
                            if (question.correctAnswer !== undefined) {
                                if (String(idx) === String(question.correctAnswer)) {
                                    backgroundColor = '#D1FAE5';
                                    borderColor = '#059669';
                                    icon = <CheckCircle size={20} color="#059669" />;
                                } else if (idx === selectedOption) {
                                    backgroundColor = '#FEE2E2';
                                    borderColor = '#DC2626';
                                    icon = <XCircle size={20} color="#DC2626" />;
                                }
                            } else {
                                // No correctAnswer available from server — just highlight selection
                                if (idx === selectedOption) {
                                    borderColor = 'var(--color-primary)';
                                    backgroundColor = '#FFF7ED';
                                }
                            }
                        } else if (idx === selectedOption) {
                            borderColor = 'var(--color-primary)';
                            backgroundColor = '#FFF7ED';
                        }

                        return (
                            <button
                                key={`option-${idx}-${String(option).substring(0, 15)}`}
                                type="button"
                                onClick={() => handleOptionSelect(idx)}
                                disabled={isAnswered}
                                style={{
                                    padding: '16px 20px',
                                    border: `2px solid ${borderColor}`,
                                    backgroundColor: backgroundColor,
                                    borderRadius: 'var(--radius-md)',
                                    cursor: isAnswered ? 'default' : 'pointer',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    fontSize: '1.1rem',
                                    fontWeight: 500,
                                    width: '100%',
                                    textAlign: 'left'
                                }}
                            >
                                {option}
                                {icon}
                            </button>
                        );
                    })}
                </div>

                {isAnswered && (
                    <div style={{ marginTop: 'auto', paddingTop: 'var(--spacing-xl)', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            onClick={handleNext}
                            disabled={submitting}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            {currentQuestion === quiz.questions.length - 1
                                ? (submitting ? 'Submitting...' : 'Finish Quiz')
                                : 'Next Question'
                            } <ArrowRight size={18} />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizRunner;
