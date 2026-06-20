const QuestionBank = require('../models/QuestionBank');
const { generateInterviewQuestions } = require('../utils/aiService');

// @desc  Generate questions via AI
// @route POST /api/questions/generate
exports.generateQuestions = async (req, res) => {
  try {
    const { jobRole, skill, difficulty, category, count } = req.body;
    if (!jobRole) return res.status(400).json({ success: false, message: 'Job role is required' });

    const questions = await generateInterviewQuestions({
      jobRole,
      skill: skill || '',
      difficulty: difficulty || 'intermediate',
      category: category || 'all',
      count: parseInt(count) || 10,
    });

    const saved = await QuestionBank.insertMany(
      questions.map(q => ({
        question:     q.question,
        category:     q.category || 'technical',
        difficulty:   q.difficulty || difficulty || 'intermediate',
        sampleAnswer: q.sampleAnswer || '',
        jobRole,
        skill:        skill || '',
        createdBy:    req.user._id,
        isAIGenerated: true,
      }))
    );

    res.json({ success: true, count: saved.length, questions: saved });
  } catch (err) {
    console.error('Generate questions error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to generate questions: ' + err.message });
  }
};

// @desc  Get questions from bank
// @route GET /api/questions
exports.getQuestions = async (req, res) => {
  try {
    const { jobRole, difficulty, category, limit = 20 } = req.query;
    const filter = {};
    if (jobRole)    filter.jobRole    = new RegExp(jobRole, 'i');
    if (difficulty) filter.difficulty = difficulty;
    if (category)   filter.category   = category;

    const questions = await QuestionBank.find(filter).limit(parseInt(limit)).sort('-createdAt');
    res.json({ success: true, count: questions.length, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
