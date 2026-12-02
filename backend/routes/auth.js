const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { sendVerificationEmail } = require('../services/emailService');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const signVerifyToken = (id) => jwt.sign({ id, purpose: 'verify-email' }, process.env.JWT_SECRET, { expiresIn: '24h' });

const validate = (rules) => async (req, res, next) => {
  await Promise.all(rules.map(r => r.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const userPayload = (u) => ({
  _id: u._id, name: u.name, email: u.email,
  role: u.role, plan: u.plan,
  sessionsUsed: u.sessionsUsed, sessionsLimit: u.sessionsLimit,
  avatar: u.avatar, isVerified: u.isVerified,
});

// POST /api/auth/signup
router.post('/signup',
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Min 6 characters'),
  ]),
  async (req, res) => {
    try {
      const { name, email, password, role } = req.body;
      if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
      const user = await User.create({ name, email, password, role: role || 'fullstack' });
      const token = signToken(user._id);

      // Send verification email (non-blocking)
      const verifyToken = signVerifyToken(user._id);
      sendVerificationEmail(email, name, verifyToken).catch(() => {});

      res.status(201).json({ token, user: userPayload(user) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// POST /api/auth/login
router.post('/login',
  validate([
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ]),
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      user.lastLogin = new Date();
      await user.save();
      const token = signToken(user._id);
      res.json({ token, user: userPayload(user) });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// GET /api/auth/verify/:token
router.get('/verify/:token', async (req, res) => {
  try {
    const { id, purpose } = jwt.verify(req.params.token, process.env.JWT_SECRET);
    if (purpose !== 'verify-email') return res.status(400).json({ message: 'Invalid token' });
    const user = await User.findByIdAndUpdate(id, { isVerified: true }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user: userPayload(user) });
  } catch (err) {
    res.status(400).json({ message: 'Token expired or invalid' });
  }
});

// POST /api/auth/resend-verification
router.post('/resend-verification', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });
    const verifyToken = signVerifyToken(user._id);
    const result = await sendVerificationEmail(user.email, user.name, verifyToken);
    if (result?.error) return res.status(500).json({ message: result.error.message || 'Email failed to send' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => res.json({ success: true }));

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => res.json(req.user));

module.exports = router;
