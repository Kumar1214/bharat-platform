// Quiz model - Learning module
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');
const User = require('../identity/User');
const Course = require('../../models/Course');

const Quiz = sequelize.define('Quiz', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: DataTypes.TEXT,
    image: {
        type: DataTypes.STRING(1024),
        allowNull: true
    },
    courseId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Course,
            key: 'id'
        }
    },
    chapter: DataTypes.STRING,
    category: {
        type: DataTypes.STRING,
        allowNull: false
    },
    difficulty: {
        type: DataTypes.ENUM('Easy', 'Medium', 'Hard'),
        allowNull: false,
        defaultValue: 'Medium'
    },
    questions: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    timeLimit: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    totalPoints: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    passingScore: {
        type: DataTypes.INTEGER,
        defaultValue: 60
    },
    allowRetake: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    showCorrectAnswers: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    randomizeQuestions: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    randomizeOptions: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    isPublished: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    attempts: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    totalAttempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    averageScore: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    createdBy: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'id'
        }
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    salePrice: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    mrp: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    studyMaterial: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    prizes: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    winners: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    shares: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    bookmarks: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    views: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    averageCompletionTime: {
        type: DataTypes.INTEGER, // in seconds
        defaultValue: 0
    }
}, {
    tableName: '"Quizzes"',
    freezeTableName: true,
    timestamps: true,
    hooks: {
        beforeSave: async (quiz) => {
            if (quiz.questions && Array.isArray(quiz.questions) && quiz.questions.length > 0) {
                // If questions are IDs (numbers or strings), we can't calculate points directly from them
                // We rely on the frontend or a separate logic to set totalPoints, OR we fetch them here.
                // Fetching inside a hook can be risky if not careful, but needed if we want auto-calculation.

                const firstQ = quiz.questions[0];
                if (typeof firstQ === 'number' || typeof firstQ === 'string') {
                    // They are IDs. Let's try to fetch them to calculate total points
                    try {
                        const Question = require('./Question');
                        const dbQuestions = await Question.findAll({ where: { id: quiz.questions } });
                        quiz.totalPoints = dbQuestions.reduce((sum, q) => sum + (q.marks || q.points || 1), 0);
                    } catch (err) {
                        console.error("Error calculating quiz points in hook:", err);
                        // Fallback: don't crash, just keep existing totalPoints or 0
                    }
                } else {
                    // They are objects
                    quiz.totalPoints = quiz.questions.reduce((sum, q) => sum + (q.marks || q.points || 1), 0);
                }
            }
            if (quiz.attempts && Array.isArray(quiz.attempts) && quiz.attempts.length > 0) {
                const totalScore = quiz.attempts.reduce((sum, attempt) => sum + (attempt.percentage || 0), 0);
                quiz.averageScore = totalScore / quiz.attempts.length;
                quiz.totalAttempts = quiz.attempts.length;
            }
        }
    }
});

Quiz.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Quiz.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

module.exports = Quiz;
