const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  email:           { type: String, required: true, unique: true, lowercase: true },
  password:        { type: String, required: true, minlength: 6, select: false },
  role:            { type: String, enum: ['candidate', 'admin'], default: 'candidate' },
  education:       { type: String, default: '' },
  experienceLevel: { type: String, enum: ['fresher', 'junior', 'mid', 'senior'], default: 'fresher' },
  targetJobRole:   { type: String, default: '' },
  skills:          [{ type: String }],
  resumeUrl:       { type: String, default: '' },
  interviewStreak: { type: Number, default: 0 },
  lastInterviewDate: { type: Date },
  resetPasswordToken:   String,
  resetPasswordExpire:  Date,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
