const router = require('express').Router();
const authMiddleware = require('../middleware/auth');

// POST /api/payment/create-order  — Razorpay integration (stub for now)
router.post('/create-order', authMiddleware, async (req, res) => {
  res.json({ message: 'Razorpay integration coming in Week 5' });
});

// POST /api/payment/verify
router.post('/verify', authMiddleware, async (req, res) => {
  res.json({ message: 'Payment verify coming in Week 5' });
});

// GET /api/payment/subscription
router.get('/subscription', authMiddleware, async (req, res) => {
  res.json({ plan: req.user.plan, sessionsUsed: req.user.sessionsUsed, sessionsLimit: req.user.sessionsLimit });
});

module.exports = router;
