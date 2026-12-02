const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  answerText:   { type: String, default: '' },
  score:        { type: Number, default: 0 },
  feedback:     { type: String, default: '' },
  strengths:    [String],
  missing:      [String],
  answeredAt:   { type: Date },
});

const sessionSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:           { type: String, required: true },
  difficulty:     { type: String, required: true },
  totalQuestions: { type: Number, required: true },
  questions:      [questionSchema],
  overallScore:   { type: Number, default: 0 },
  grade:          { type: String, default: '' },
  summary:        { type: String, default: '' },
  strongTopics:   [String],
  weakTopics:     [String],
  status:         { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
  duration:       { type: Number, default: 0 },
  completedAt:    { type: Date },
}, { timestamps: true });

sessionSchema.index({ userId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Session', sessionSchema);
