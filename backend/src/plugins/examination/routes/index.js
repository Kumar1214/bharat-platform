const express = require('express');
const router = express.Router();

// Import existing learning module routes (exams/quizzes are in learning module, not content)
// Import existing learning module routes (exams/quizzes are in learning module, not content)
const examsRouter = require('../../../modules/learning/exams.routes');
const quizzesRouter = require('../../../modules/learning/quizzes.routes');
const questionsRouter = require('../../../modules/learning/questions.routes');

// Mount existing routes
router.use('/exams', examsRouter);
router.use('/quizzes', quizzesRouter);
router.use('/questions', questionsRouter);

module.exports = router;
