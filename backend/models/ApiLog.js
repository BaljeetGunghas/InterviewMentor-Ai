const mongoose = require('mongoose');

/**
 * ApiLog — records every outbound external API call
 * Services: gemini | elevenlabs | anam | razorpay | resend | cloudinary
 */
const apiLogSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  session:    { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewSession', default: null },
  service:    { type: String, enum: ['groq', 'gemini', 'elevenlabs', 'anam', 'razorpay', 'resend', 'cloudinary', 'other'], required: true, index: true },
  action:     { type: String, required: true },        // e.g. 'generateQuestion', 'scoreAnswer', 'sessionToken'
  endpoint:   { type: String, default: '' },
  method:     { type: String, default: 'POST' },
  statusCode: { type: Number, default: null },
  duration:   { type: Number, default: 0 },            // ms
  success:    { type: Boolean, default: true },
  error:      { type: String, default: null },
  metadata:   { type: mongoose.Schema.Types.Mixed, default: {} }, // truncated req/res snippets
}, { timestamps: true });

apiLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ApiLog', apiLogSchema);
