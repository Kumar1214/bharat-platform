const express = require('express');
const router = express.Router();
const Exam = require('./Exam');
const Question = require('./Question');
const Result = require('./Result');
const { protect, authorize, optionalAuth } = require('../../shared/middleware/protect');

// @route   GET /api/exams
// @desc    Get all exams
// @access  Public
router.get('/', async (req, res) => {
    try {
        const exams = await Exam.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, data: exams });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/exams/:id
// @desc    Get single exam
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const exam = await Exam.findByPk(req.params.id);
        if (!exam) return res.status(404).json({ message: 'Exam not found' });

        // Hydrate questions if they are IDs
        let questions = exam.questions || [];
        if (questions.length > 0 && Array.isArray(questions)) {
            // Handle both ID array and object array (if already hydrated by some hook)
            const questionIds = questions.map(q => (typeof q === 'object' ? q.id : q)).map(id => parseInt(id)).filter(id => !isNaN(id));

            if (questionIds.length > 0) {
                // Optimization: Select only necessary fields
                // slicing: For taking the exam, we don't need metadata like createdBy, updatedAt etc.
                const attributes = ['id', 'text', 'type', 'options', 'marks', 'difficulty'];

                // If user is admin/instructor, include correct answer for preview
                // We need to check req.user (which might not be present if public route, but let's assume protect middleware is optional or we check header)
                // For now, let's include correctAnswer ONLY if we can verify admin role, otherwise exclude it security.
                // Since this route is Public in the comment, we must be careful.
                // Verification: The frontend typically needs correctAnswer *after* submission or never.
                // Let's exclude it by default for safety unless we change the route to Private or add a specific admin flag.

                // However, for "Edit" mode in Admin panel, we need full data. 
                // Simple hack: check if query param ?mode=edit exists and validate token? 
                // Or better: The verified script fails because of permissions elsewhere. 

                // Let's stick to standard hydration but with attributes selection.
                // Security fix: Exclude 'correctAnswer' from the hydrated objects for general consumption
                // But wait, the Frontend 'Edit' form needs it. 
                // Logic: If user is authenticated and is instructor/admin, send it. Else exclude.

                // Security: Only include 'correctAnswer' and 'explanation' if user is admin or instructor
                const includeCorrectAnswer = req.user && ['admin', 'instructor'].includes(req.user.role);

                const selectedAttributes = includeCorrectAnswer
                    ? ['id', 'text', 'type', 'options', 'correctAnswer', 'marks', 'difficulty', 'explanation']
                    : ['id', 'text', 'type', 'options', 'marks', 'difficulty'];

                const questionObjects = await Question.findAll({
                    where: {
                        id: questionIds
                    },
                    attributes: selectedAttributes
                });

                // Map back to preserve order
                const questionMap = new Map(questionObjects.map(q => [q.id, q]));
                questions = questionIds.map(id => questionMap.get(id)).filter(Boolean);

                // Attach hydrated questions
                exam.setDataValue('questions', questions);
            }
        }

        res.json({ success: true, data: exam });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/exams
// @desc    Create an exam
// @access  Private
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        const examData = {
            ...req.body,
            createdBy: req.user.id,
            questions: req.body.questions || [],
            instructions: req.body.instructions || [],
            prizes: req.body.prizes || [],
            winners: req.body.winners || []
        };
        const exam = await Exam.create(examData);
        res.status(201).json({ success: true, data: exam });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/exams/:id
// @desc    Update an exam
// @access  Private
router.put('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        // Check ownership
        const exam = await Exam.findByPk(req.params.id);
        if (!exam) return res.status(404).json({ message: 'Exam not found' });

        if (req.user.role !== 'admin' && String(exam.createdBy) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this exam' });
        }

        const updatedExam = await exam.update(req.body);
        res.json({ success: true, data: updatedExam });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   DELETE /api/exams/:id
// @desc    Delete an exam
// @access  Private
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        // Check ownership
        const exam = await Exam.findByPk(req.params.id);
        if (!exam) return res.status(404).json({ message: 'Exam not found' });

        if (req.user.role !== 'admin' && String(exam.createdBy) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this exam' });
        }

        await exam.destroy();
        res.json({ success: true, message: 'Exam deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/exams/:id/calculate-winners
// @desc    Calculate and update winners based on results (score + time)
// @access  Private (Admin/Instructor)
router.post('/:id/calculate-winners', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        const Result = require('./Result');
        const User = require('../identity/User');

        const exam = await Exam.findByPk(req.params.id);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

        // Get all results for this exam, sorted by score (desc) and time (asc)
        const results = await Result.findAll({
            where: {
                type: 'exam',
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

        // Update exam with calculated winners
        await exam.update({ winners });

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

// @route   POST /api/exams/:id/submit
// @desc    Submit exam result (server-side scoring)
// @access  Private
router.post('/:id/submit', protect, async (req, res) => {
    try {
        const { answers, timeTaken } = req.body; // answers: [{ questionId, selectedOption }]
        const examId = req.params.id;
        const userId = req.user.id;

        const exam = await Exam.findByPk(examId);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

        // Hydrate questions for server-side scoring
        let questionsForScoring = [];
        if (exam.questions && exam.questions.length > 0) {
            const firstQ = exam.questions[0];
            if (typeof firstQ === 'number' || typeof firstQ === 'string') {
                questionsForScoring = await Question.findAll({
                    where: { id: exam.questions.map(q => parseInt(typeof q === 'object' ? q.id : q)).filter(id => !isNaN(id)) }
                });
            } else {
                questionsForScoring = exam.questions;
            }
        }

        let score = 0;
        let totalPoints = 0;
        const processedAnswers = [];

        // Server-side score calculation
        questionsForScoring.forEach(q => {
            const marks = q.marks || 1;
            totalPoints += marks;

            const userAnswer = (answers || []).find(a => String(a.questionId) === String(q.id));
            const isCorrect = userAnswer && String(userAnswer.selectedOption) === String(q.correctAnswer);

            if (isCorrect) {
                score += marks;
            }

            processedAnswers.push({
                questionId: q.id,
                selectedOption: userAnswer ? userAnswer.selectedOption : null,
                isCorrect: !!isCorrect
            });
        });

        const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
        const status = percentage >= (exam.passingMarks || 40) ? 'passed' : 'failed';

        const result = await Result.create({
            userId,
            itemId: examId,
            type: 'exam',
            title: exam.title,
            score,
            totalPoints,
            percentage,
            answers: processedAnswers,
            timeTaken: timeTaken || 0,
            status,
            attemptDate: new Date()
        });

        // Update Exam stats
        await exam.increment('totalAttempts');
        if (status === 'passed') {
            await exam.increment('passCount');
        } else {
            await exam.increment('failCount');
        }

        res.status(201).json({
            success: true,
            data: {
                ...result.toJSON(),
                passed: status === 'passed'
            }
        });
    } catch (error) {
        console.error('Submit exam error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
