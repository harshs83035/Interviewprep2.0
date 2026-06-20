const Report = require('../models/Report');
const { analyzeSkillGap } = require('../utils/aiService');

// @desc  Get report by interview ID
// @route GET /api/reports/:interviewId
exports.getReport = async (req, res) => {
  try {
    const report = await Report.findOne({ interviewId: req.params.interviewId, userId: req.user._id })
      .populate('interviewId', 'jobRole interviewType difficulty completedAt duration');
    if (!report) return res.status(404).json({ success: false, message: 'Report not found. Complete the interview first.' });
    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all reports for user
// @route GET /api/reports
exports.getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .populate('interviewId', 'jobRole interviewType completedAt overallScore')
      .sort('-createdAt');
    res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Skill gap analysis
// @route POST /api/reports/skill-gap
exports.skillGapAnalysis = async (req, res) => {
  try {
    const { targetRole, userSkills } = req.body;
    if (!targetRole) return res.status(400).json({ success: false, message: 'Target role is required' });

    const recentReports = await Report.find({ userId: req.user._id }).sort('-createdAt').limit(3);
    const weakAreas = recentReports.flatMap(r => r.weaknesses || []).slice(0, 5);

    const analysis = await analyzeSkillGap({ targetRole, userSkills: userSkills || [], weakAreas });
    res.json({ success: true, analysis });
  } catch (err) {
    console.error('Skill gap error:', err.message);
    res.status(500).json({ success: false, message: 'Skill gap analysis failed: ' + err.message });
  }
};
