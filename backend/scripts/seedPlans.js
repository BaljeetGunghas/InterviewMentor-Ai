require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Plan = require('../models/Plan');

const plans = [
  {
    name: 'free',
    displayName: 'Free Plan',
    description: 'Perfect to get started with AI interview practice.',
    monthlyPrice: 0,
    annualPrice: 0,
    annualTotal: 0,
    badge: '',
    isPopular: false,
    sortOrder: 0,
    features: [
      { label: '3 interview sessions per month',   included: true },
      { label: '5 AI questions per session',        included: true },
      { label: 'Real-time answer scoring',          included: true },
      { label: 'Basic AI feedback',                 included: true },
      { label: 'Frontend, Backend & HR roles',      included: true },
      { label: 'Hard difficulty questions',         included: false },
      { label: 'PDF report download',               included: false },
      { label: 'Score trend analytics',             included: false },
      { label: 'Priority support',                  included: false },
    ],
    limits: {
      sessionsPerMonth: 3,
      questionsPerSession: 5,
      difficulties: ['easy', 'medium'],
      pdfReport: false,
      analytics: false,
    },
  },
  {
    name: 'premium',
    displayName: 'Premium Plan',
    description: 'Unlimited practice to land your dream job.',
    monthlyPrice: 299,
    annualPrice: 199,
    annualTotal: 2388,
    badge: 'Most Popular',
    isPopular: true,
    sortOrder: 1,
    features: [
      { label: 'Unlimited interview sessions',      included: true },
      { label: 'Up to 15 questions per session',    included: true },
      { label: 'Real-time answer scoring',          included: true },
      { label: 'Detailed AI feedback & examples',   included: true },
      { label: 'All roles including System Design', included: true },
      { label: 'Hard difficulty questions',         included: true },
      { label: 'PDF report download',               included: true },
      { label: 'Score trend analytics',             included: true },
      { label: 'Priority support',                  included: true },
    ],
    limits: {
      sessionsPerMonth: -1,
      questionsPerSession: 15,
      difficulties: ['easy', 'medium', 'hard'],
      pdfReport: true,
      analytics: true,
    },
    razorpayMonthlyPlanId: process.env.RAZORPAY_MONTHLY_PLAN || '',
    razorpayAnnualPlanId:  process.env.RAZORPAY_ANNUAL_PLAN || '',
  },
];

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await Plan.deleteMany({});
  await Plan.insertMany(plans);
  console.log('✅ Plans seeded');
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
