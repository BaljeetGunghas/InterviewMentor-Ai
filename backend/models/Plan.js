const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  name:         { type: String, required: true, unique: true }, // 'free' | 'premium'
  displayName:  { type: String, required: true },
  description:  { type: String, default: '' },
  monthlyPrice: { type: Number, required: true },   // INR
  annualPrice:  { type: Number, required: true },   // INR per month (billed annually)
  annualTotal:  { type: Number, required: true },   // total per year
  currency:     { type: String, default: 'INR' },
  badge:        { type: String, default: '' },      // e.g. "Most Popular"
  isPopular:    { type: Boolean, default: false },
  features:     [{ label: String, included: Boolean }],
  limits: {
    sessionsPerMonth: { type: Number, default: 3 }, // -1 = unlimited
    questionsPerSession: { type: Number, default: 5 },
    difficulties: [String],
    pdfReport: { type: Boolean, default: false },
    analytics: { type: Boolean, default: false },
  },
  razorpayMonthlyPlanId: { type: String, default: '' },
  razorpayAnnualPlanId:  { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
