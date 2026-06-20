const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  interviewId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true },
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  overallScore: { type: Number, required: true },
  skillScores: {
    technicalAccuracy:    { type: Number, default: 0 },
    communication:        { type: Number, default: 0 },
    completeness:         { type: Number, default: 0 },
    problemSolving:       { type: Number, default: 0 },
    confidence:           { type: Number, default: 0 },
  },
  strengths:          [{ type: String }],
  weaknesses:         [{ type: String }],
  improvements:       [{ type: String }],
  missingSkills:      [{ type: String }],
  recommendations:    [{ type: String }],
  summary:            { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
