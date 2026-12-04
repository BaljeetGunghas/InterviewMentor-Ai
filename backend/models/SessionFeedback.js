const mongoose = require('mongoose');

/**
 * SessionFeedback — one document per answered question
 * Separated from InterviewSession so evaluations can be queried/deleted independently
 */
const sessionFeedbackSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  session:       { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewSession', required: true, index: true },
  questionIndex: { type: Number, required: true },
  question:      { type: String, required: true },
  answer:        { type: String, default: '' },
  score:         { type: Number, min: 0, max: 10, default: 0 },
  feedback:      { type: String, default: '' },
  strengths:     [String],
  improvements:  [String],
  keywords:      [String],
  timeTaken:     { type: Number, default: 0 },   // seconds
  answeredAt:    { type: Date, default: Date.now },
}, { timestamps: true });

sessionFeedbackSchema.index({ user: 1, session: 1, questionIndex: 1 }, { unique: true });

module.exports = mongoose.model('SessionFeedback', sessionFeedbackSchema);
