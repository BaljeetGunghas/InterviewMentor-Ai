const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  question:      { type: String, required: true },
  answer:        { type: String, default: '' },
  score:         { type: Number, min: 0, max: 10, default: null },
  feedback:      { type: String, default: '' },
  keywords:      [String],
  answeredAt:    { type: Date },
}, { _id: false });

const interviewSessionSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:        { type: String, required: true },
  difficulty:  { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  questions:      [String],
  questionMeta:   [{ type: { type: String }, skill: String }], // per-question type + skill area
  totalQuestions: { type: Number, default: 5 },
  answers:     [answerSchema],
  status:      { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
  currentIndex:{ type: Number, default: 0 },
  totalScore:  { type: Number, default: null },
  avgScore:    { type: Number, default: null },
  duration:     { type: Number, default: 0 }, // seconds
  startedAt:    { type: Date, default: Date.now },
  endedAt:      { type: Date },
  overallGrade: { type: String, default: null },
  strongTopics: [String],
  weakTopics:   [String],
  advice:       { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
