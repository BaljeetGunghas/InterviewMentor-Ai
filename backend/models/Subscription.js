const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  razorpayOrderId:   { type: String },
  razorpayPaymentId: { type: String },
  plan:              { type: String, enum: ['monthly', 'annual'], required: true },
  amount:            { type: Number, required: true },
  currency:          { type: String, default: 'INR' },
  status:            { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
  startDate:         { type: Date, required: true },
  endDate:           { type: Date, required: true },
  autoRenew:         { type: Boolean, default: true },
}, { timestamps: true });

subscriptionSchema.index({ userId: 1, status: 1, endDate: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
