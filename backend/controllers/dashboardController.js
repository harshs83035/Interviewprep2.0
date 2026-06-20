const Interview = require('../models/Interview');
const Report = require('../models/Report');
const User = require('../models/User');

// @desc  Candidate dashboard data
// @route GET /api/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const [interviews, reports, user] = await Promise.all([
      Interview.find({ userId, status: 'completed' }).sort('-completedAt').limit(10),
      Report.find({ userId }).sort('-createdAt'),
      User.findById(userId),
    ]);

    const totalInterviews = interviews.length;
    const avgScore = totalInterviews
      ? Math.round(interviews.reduce((s, i) => s + (i.overallScore || 0), 0) / totalInterviews)
      : 0;
    const bestScore = totalInterviews ? Math.max(...interviews.map(i => i.overallScore || 0)) : 0;

    const progressData = interviews.slice(0, 7).reverse().map((iv, idx) => ({
      label: `#${idx + 1}`,
      score: iv.overallScore || 0,
      date:  iv.completedAt,
      role:  iv.jobRole,
    }));

    // Average skill scores across all reports
    const skillAvg = { technicalAccuracy: 0, communication: 0, completeness: 0, problemSolving: 0, confidence: 0 };
    if (reports.length) {
      reports.forEach(r => {
        Object.keys(skillAvg).forEach(k => {
          skillAvg[k] += (r.skillScores?.[k] || 0);
        });
      });
      Object.keys(skillAvg).forEach(k => {
        skillAvg[k] = Math.round(skillAvg[k] / reports.length);
      });
    }

    res.json({
      success: true,
      stats: {
        totalInterviews,
        avgScore,
        bestScore,
        streak: user?.interviewStreak || 0,
      },
      progressData,
      skillAvg,
      recentInterviews: interviews.slice(0, 5),
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Admin analytics
// @route GET /api/dashboard/admin
exports.getAdminAnalytics = async (req, res) => {
  try {
    const [totalUsers, totalInterviews, avgScoreAgg] = await Promise.all([
      User.countDocuments({ role: 'candidate' }),
      Interview.countDocuments({ status: 'completed' }),
      Interview.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, avg: { $avg: '$overallScore' } } },
      ]),
    ]);

    const recentUsers = await User.find({ role: 'candidate' })
      .sort('-createdAt')
      .limit(10)
      .select('name email targetJobRole experienceLevel createdAt');

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalInterviews,
        avgScore: avgScoreAgg[0]?.avg ? parseFloat(avgScoreAgg[0].avg.toFixed(1)) : 0,
      },
      recentUsers,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
