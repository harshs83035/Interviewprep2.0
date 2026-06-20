const Interview = require('../models/Interview');
const Report = require('../models/Report');
const User = require('../models/User');
const { generateInterviewQuestions, evaluateAnswer, generatePerformanceReport, getMockInterviewResponse } = require('../utils/aiService');

// @desc  Start a new interview
// @route POST /api/interviews/start
exports.startInterview = async (req, res) => {
  try {
    const { jobRole, skills, interviewType, difficulty } = req.body;
    if (!jobRole) return res.status(400).json({ success: false, message: 'Job role is required' });

    const rawQuestions = await generateInterviewQuestions({
      jobRole,
      skill: skills && skills.length ? skills[0] : '',
      difficulty: difficulty || 'intermediate',
      category: interviewType || 'mixed',
      count: 7,
    });

    const interview = await Interview.create({
      userId: req.user._id,
      jobRole,
      skills: skills || [],
      interviewType: interviewType || 'mixed',
      difficulty: difficulty || 'intermediate',
      questions: rawQuestions.map(q => ({
        question:   q.question,
        category:   q.category || 'technical',
        difficulty: q.difficulty || difficulty || 'intermediate',
      })),
    });

    res.status(201).json({ success: true, interview });
  } catch (err) {
    console.error('Start interview error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to start interview: ' + err.message });
  }
};

// @desc  Submit answer for a question
// @route POST /api/interviews/answer
exports.submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer } = req.body;
    if (interviewId === undefined || questionIndex === undefined) {
      return res.status(400).json({ success: false, message: 'interviewId and questionIndex are required' });
    }

    const interview = await Interview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    if (interview.status === 'completed') return res.status(400).json({ success: false, message: 'Interview already completed' });

    const idx = parseInt(questionIndex);
    const q = interview.questions[idx];
    if (!q) return res.status(400).json({ success: false, message: 'Invalid question index' });

    const evaluation = await evaluateAnswer({ question: q.question, answer: answer || '', jobRole: interview.jobRole });

    interview.questions[idx].userAnswer = answer || '';
    interview.questions[idx].score      = evaluation.score;
    interview.questions[idx].aiFeedback = evaluation.feedback;
    await interview.save();

    const nextIndex = idx + 1 < interview.questions.length ? idx + 1 : null;
    res.json({ success: true, evaluation, nextQuestionIndex: nextIndex });
  } catch (err) {
    console.error('Submit answer error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to evaluate answer: ' + err.message });
  }
};

// @desc  Mock interview chat message
// @route POST /api/interviews/chat
exports.mockChatMessage = async (req, res) => {
  try {
    const { interviewId, conversationHistory, userAnswer } = req.body;
    const interview = await Interview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    const aiResponse = await getMockInterviewResponse({
      jobRole: interview.jobRole,
      conversationHistory: conversationHistory || [],
      userAnswer: userAnswer || '',
    });
    res.json({ success: true, message: aiResponse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Complete interview and generate report
// @route POST /api/interviews/complete
exports.completeInterview = async (req, res) => {
  try {
    const { interviewId, duration } = req.body;
    const interview = await Interview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    if (interview.status === 'completed') {
      // Already completed — just return existing report
      const existingReport = await Report.findOne({ interviewId: interview._id });
      return res.json({ success: true, interview, report: existingReport });
    }

    const answered = interview.questions.filter(q => q.userAnswer && q.userAnswer.trim());
    const overallScore = answered.length
      ? Math.round(answered.reduce((sum, q) => sum + (q.score || 0), 0) / answered.length)
      : 0;

    interview.overallScore = overallScore;
    interview.status       = 'completed';
    interview.completedAt  = new Date();
    interview.duration     = duration || 0;
    await interview.save();

    // Generate detailed AI report
    let reportData;
    try {
      reportData = await generatePerformanceReport({ jobRole: interview.jobRole, questions: interview.questions, overallScore });
    } catch (aiErr) {
      console.error('Report generation error:', aiErr.message);
      reportData = {
        summary: `Interview for ${interview.jobRole} completed with a score of ${overallScore}/100.`,
        skillScores: { technicalAccuracy: overallScore, communication: overallScore, completeness: overallScore, problemSolving: overallScore, confidence: overallScore },
        strengths: ['Completed the interview session'],
        weaknesses: ['Continue practicing regularly'],
        improvements: ['Review incorrect answers', 'Practice more questions'],
        missingSkills: [],
        recommendations: ['Keep practicing daily', 'Review core concepts'],
      };
    }

    const report = await Report.create({
      interviewId:  interview._id,
      userId:       req.user._id,
      overallScore,
      skillScores:     reportData.skillScores,
      strengths:       reportData.strengths       || [],
      weaknesses:      reportData.weaknesses      || [],
      improvements:    reportData.improvements    || [],
      missingSkills:   reportData.missingSkills   || [],
      recommendations: reportData.recommendations || [],
      summary:         reportData.summary         || '',
    });

    // Update streak
    try {
      const user = await User.findById(req.user._id);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const last = user.lastInterviewDate ? new Date(user.lastInterviewDate) : null;
      if (last) last.setHours(0, 0, 0, 0);
      const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
      if (!last || last.getTime() === yesterday.getTime()) {
        user.interviewStreak = (user.interviewStreak || 0) + 1;
      } else if (!last || last.getTime() !== today.getTime()) {
        user.interviewStreak = 1;
      }
      user.lastInterviewDate = new Date();
      await user.save();
    } catch (streakErr) {
      console.error('Streak update error:', streakErr.message);
    }

    res.json({ success: true, interview, report });
  } catch (err) {
    console.error('Complete interview error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to complete interview: ' + err.message });
  }
};

// @desc  Get all interviews for logged-in user
// @route GET /api/interviews
exports.getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id }).sort('-createdAt');
    res.json({ success: true, count: interviews.length, interviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get single interview by ID
// @route GET /api/interviews/:id
exports.getInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, userId: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
