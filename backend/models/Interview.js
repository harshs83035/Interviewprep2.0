const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question:   { type: String, required: true },
  category:   { type: String, enum: ['technical', 'behavioral', 'hr'], default: 'technical' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  userAnswer: { type: String, default: '' },
  aiFeedback: { type: String, default: '' },
  score:      { type: Number, default: 0 },
});

const interviewSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobRole:       { type: String, required: true },
  skills:        [{ type: String }],
  interviewType: { type: String, enum: ['technical', 'hr', 'mixed'], default: 'mixed' },
  difficulty:    { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  questions:     [questionSchema],
  status:        { type: String, enum: ['in_progress', 'completed', 'abandoned'], default: 'in_progress' },
  overallScore:  { type: Number, default: 0 },
  duration:      { type: Number, default: 0 },
  completedAt:   { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
