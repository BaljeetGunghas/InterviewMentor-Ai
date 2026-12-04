const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  orderId:   { type: String, required: true, unique: true },
  paymentId: { type: String, default: '' },
  signature: { type: String, default: '' },
  amount:    { type: Number, required: true },   // in paise (₹299 = 29900)
  currency:  { type: String, default: 'INR' },
  billing:   { type: String, enum: ['monthly', 'annual'], required: true },
  plan:      { type: String, default: 'premium' },
  status:    { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
  paidAt:    { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
