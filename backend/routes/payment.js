const router   = require('express').Router();
const crypto   = require('crypto');
const Razorpay = require('razorpay');
const authMiddleware = require('../middleware/auth');
const User    = require('../models/User');
const Plan    = require('../models/Plan');
const Payment = require('../models/Payment');

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

const getPremiumPrices = async () => {
  const plan = await Plan.findOne({ name: 'premium' });
  return {
    monthly: { amount: (plan?.monthlyPrice ?? 299) * 100, label: 'Premium Monthly' },
    annual:  { amount: (plan?.annualTotal  ?? 1988) * 100, label: 'Premium Annual'  },
  };
};

// POST /api/payment/create-order
router.post('/create-order', authMiddleware, async (req, res) => {
  try {
    const { billing = 'monthly' } = req.body;
    const PRICES = await getPremiumPrices();
    const plan = PRICES[billing] || PRICES.monthly;

    const order = await razorpay.orders.create({
      amount:   plan.amount,
      currency: 'INR',
      receipt:  `receipt_${req.user._id}_${Date.now()}`,
      notes:    { userId: String(req.user._id), billing },
    });

    // Create a pending Payment record
    await Payment.create({
      user:    req.user._id,
      orderId: order.id,
      amount:  order.amount,
      billing,
      status:  'created',
    });

    res.json({
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      keyId:    process.env.RAZORPAY_KEY_ID,
      name:     req.user.name,
      email:    req.user.email,
      billing,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/payment/verify
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, billing } = req.body;

    // Verify HMAC signature
    const body    = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(body)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    // Update Payment record to paid
    await Payment.findOneAndUpdate(
      { orderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        status:    'paid',
        paidAt:    new Date(),
      }
    );

    // Calculate expiry: 30 days (monthly) or 365 days (annual)
    const days = billing === 'annual' ? 365 : 30;
    const planExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    // Upgrade user plan
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { plan: 'premium', sessionsLimit: -1, planExpiresAt },
      { new: true }
    ).select('-password');

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/payment/subscription
router.get('/subscription', authMiddleware, async (req, res) => {
  res.json({
    plan: req.user.plan,
    sessionsUsed:  req.user.sessionsUsed,
    sessionsLimit: req.user.sessionsLimit,
  });
});

// GET /api/payment/history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-signature -__v');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
