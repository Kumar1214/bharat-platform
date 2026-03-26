const express = require('express');
const router = express.Router();
const Quiz = require('./Quiz');
const Result = require('./Result');
const { protect, authorize, optionalAuth } = require('../../shared/middleware/protect');

// @route   GET /api/quizzes
// @desc    Get all quizzes
// @access  Public
router.get('/', async (req, res) => {
    try {
        const quizzes = await Quiz.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, data: quizzes });
    } catch (error) {
        res.status(500).json({ message: error.message, sql: error.sql });
    }
});

// @route   GET /api/quizzes/my-results
// @desc    Get current user's quiz results
// @access  Private
router.get('/my-results', protect, async (req, res) => {
    try {
        const results = await Result.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            // Include Quiz title if needed, though Result has a title copy
        });
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/quizzes/:id
// @desc    Get single quiz
// @access  Public (Optional auth for personalized data)
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        // Hydrate questions if they are IDs (Fix for Frontend Crash)
        let questions = quiz.questions || [];
        if (questions.length > 0 && (typeof questions[0] === 'number' || typeof questions[0] === 'string')) {
            const Question = require('./Question');
            const questionIds = questions.map(id => parseInt(id)).filter(id => !isNaN(id));

            // Security: Only include 'correctAnswer' and 'explanation' if user is admin or instructor
            const includeCorrectAnswer = req.user && ['admin', 'instructor'].includes(req.user.role);
            const selectedAttributes = includeCorrectAnswer
                ? ['id', 'text', 'type', 'options', 'correctAnswer', 'marks', 'difficulty', 'explanation']
                : ['id', 'text', 'type', 'options', 'marks', 'difficulty'];

            const questionObjects = await Question.findAll({
                where: { id: questionIds },
                attributes: selectedAttributes
            });

            // Map back to preserve order
            const questionMap = new Map(questionObjects.map(q => [q.id, q]));
            questions = questionIds.map(id => questionMap.get(id)).filter(Boolean);

            quiz.setDataValue('questions', questions);
        }

        res.json({ success: true, data: quiz });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/quizzes
// @desc    Create a quiz
// @access  Private
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        const quizData = {
            ...req.body,
            createdBy: req.user.id,
            questions: req.body.questions || [],
            attempts: []
        };
        const quiz = await Quiz.create(quizData);
        res.status(201).json({ success: true, data: quiz });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/quizzes/:id
// @desc    Update a quiz
// @access  Private
router.put('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        // Check ownership
        const quiz = await Quiz.findByPk(req.params.id);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (req.user.role !== 'admin' && String(quiz.createdBy) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this quiz' });
        }

        const updatedQuiz = await quiz.update(req.body);
        res.json({ success: true, data: updatedQuiz });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   POST /api/quizzes/:id/submit
// @desc    Submit a quiz attempt
// @access  Private
router.post('/:id/submit', protect, async (req, res) => {
    try {
        const { answers } = req.body; // Array of { questionId, selectedOption }
        const quiz = await Quiz.findByPk(req.params.id);

        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        // Hydrate questions for scoring
        let questionsForScoring = [];
        if (quiz.questions && quiz.questions.length > 0) {
            const firstQ = quiz.questions[0];
            if (typeof firstQ === 'number' || typeof firstQ === 'string') {
                // Fetch from DB
                const Question = require('./Question');
                questionsForScoring = await Question.findAll({
                    where: { id: quiz.questions }
                });
            } else {
                questionsForScoring = quiz.questions;
            }
        }

        let score = 0;
        let totalPoints = 0;
        const processedAnswers = [];

        // Calculate Score
        questionsForScoring.forEach(q => {
            const points = q.marks || 1;
            totalPoints += points;

            const userAnswer = answers.find(a => String(a.questionId) === String(q.id));
            // Loose comparison for strings/numbers
            const isCorrect = userAnswer && String(userAnswer.selectedOption) === String(q.correctAnswer);

            if (isCorrect) {
                score += points;
            }

            processedAnswers.push({
                questionId: q.id,
                selectedOption: userAnswer ? userAnswer.selectedOption : null,
                isCorrect
            });
        });

        const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
        const status = percentage >= (quiz.passingScore || 60) ? 'passed' : 'failed';

        // 1. Save to Result Table
        const result = await Result.create({
            userId: req.user.id,
            itemId: quiz.id,
            type: 'quiz',
            title: quiz.title,
            score,
            totalPoints,
            percentage,
            answers: processedAnswers,
            status,
            timeTaken: req.body.timeTaken || 0 // Capture timeTaken from request
        });

        // 2. Legacy Support: Update Quiz.attempts (Optional, but good for aggregate stats)
        const attemptRecord = {
            userId: req.user.id,
            score,
            percentage,
            date: new Date()
        };

        let attempts = quiz.attempts || [];
        // Ensure it's an array (SQLite JSON parsing safety)
        if (typeof attempts === 'string') {
            try { attempts = JSON.parse(attempts); } catch (e) { attempts = []; }
        }

        attempts.push(attemptRecord);

        await quiz.update({
            attempts: attempts,
            // Recalculate averages directly if needed or let hooks handle it
        });

        res.json({ success: true, data: result });

    } catch (error) {
        console.error('Quiz Submit Error:', error);
        res.status(500).json({ message: error.message });
    }
});



// @route   DELETE /api/quizzes/:id
// @desc    Delete a quiz
// @access  Private
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        // Check ownership
        const quiz = await Quiz.findByPk(req.params.id);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (req.user.role !== 'admin' && String(quiz.createdBy) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this quiz' });
        }

        await quiz.destroy();
        res.json({ success: true, message: 'Quiz deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/quizzes/:id/calculate-winners
// @desc    Calculate and update winners based on results (score + time)
// @access  Private (Admin/Instructor)
router.post('/:id/calculate-winners', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        const User = require('../identity/User');

        const quiz = await Quiz.findByPk(req.params.id);
        if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

        // Get all results for this quiz, sorted by score (desc) and time (asc)
        const results = await Result.findAll({
            where: {
                type: 'quiz',
                itemId: req.params.id,
                status: 'passed' // Only consider passed attempts
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email', 'avatar']
            }],
            order: [
                ['score', 'DESC'],      // Higher score first
                ['timeTaken', 'ASC'],   // Faster time first (for same score)
                ['attemptDate', 'ASC']  // Earlier attempt (tiebreaker)
            ],
            limit: 10 // Top 10 winners
        });

        // Format winners
        const winners = results.map((result, index) => ({
            rank: index + 1,
            name: result.user?.name || 'Unknown',
            score: `${result.score}/${result.totalPoints}`,
            time: result.timeTaken ? `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s` : 'N/A',
            avatar: result.user?.avatar || '',
            userId: result.userId,
            percentage: result.percentage
        }));

        // Update quiz with calculated winners
        await quiz.update({ winners });

        res.json({
            success: true,
            message: `${winners.length} winners calculated and updated`,
            data: { winners }
        });
    } catch (error) {
        console.error('Calculate winners error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
