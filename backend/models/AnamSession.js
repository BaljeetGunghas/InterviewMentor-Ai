const mongoose = require('mongoose');

/**
 * AnamSession — tracks Anam AI session tokens per interview
 * One document per interview session that uses Anam
 */
const anamSessionSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  interviewSession: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewSession', default: null },
  personaId:     { type: String, required: true },
  sessionToken:  { type: String, required: true },     // token from Anam API
  sessionUrl:    { type: String, default: null },      // streaming URL if provided
  expiresAt:     { type: Date, required: true },
  status:        { type: String, enum: ['active', 'ended', 'expired'], default: 'active' },
  endedAt:       { type: Date, default: null },
}, { timestamps: true });

anamSessionSchema.index({ user: 1, status: 1 });
anamSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL auto-delete

module.exports = mongoose.model('AnamSession', anamSessionSchema);
