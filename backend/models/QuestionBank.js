const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
  question:   { type: String, required: true },
  jobRole:    { type: String, required: true },
  skill:      { type: String, default: '' },
  category:   { type: String, enum: ['technical', 'behavioral', 'hr'], default: 'technical' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  sampleAnswer: { type: String, default: '' },
  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isAIGenerated: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
