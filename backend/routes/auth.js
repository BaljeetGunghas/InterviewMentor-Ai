const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { sendVerificationEmail, sendPasswordResetEmail, sendReactivationEmail } = require('../services/emailService');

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
  role: u.role, plan: u.plan, planExpiresAt: u.planExpiresAt,
  sessionsUsed: u.sessionsUsed, sessionsLimit: u.sessionsLimit,
  avatar: u.avatar, isVerified: u.isVerified,
  createdAt: u.createdAt,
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
      if (!user.isActive) {
        return res.status(403).json({ message: 'Account deactivated', deactivated: true });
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

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    // Always return success to prevent email enumeration
    if (!user) return res.json({ success: true });
    const resetToken = jwt.sign({ id: user._id, purpose: 'reset-password' }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const result = await sendPasswordResetEmail(user.email, user.name, resetToken);
    if (result?.error) return res.status(500).json({ message: result.error.message });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: 'Token and password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const { id, purpose } = jwt.verify(token, process.env.JWT_SECRET);
    if (purpose !== 'reset-password') return res.status(400).json({ message: 'Invalid token' });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.password = password;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Reset link has expired. Please request a new one.' : 'Invalid or expired token';
    res.status(400).json({ message: msg });
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => res.json({ success: true }));

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => res.json(req.user));

// POST /api/auth/request-reactivation — send reactivation email (no auth needed)
router.post('/request-reactivation', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });
    const user = await User.findOne({ email });
    // Always return success to prevent email enumeration
    if (!user || user.isActive) return res.json({ success: true });
    const token = jwt.sign({ id: user._id, purpose: 'reactivate' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    await sendReactivationEmail(user.email, user.name, token);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/reactivate/:token
router.get('/reactivate/:token', async (req, res) => {
  try {
    const { id, purpose } = jwt.verify(req.params.token, process.env.JWT_SECRET);
    if (purpose !== 'reactivate') return res.status(400).json({ message: 'Invalid token' });
    const user = await User.findByIdAndUpdate(id, { isActive: true }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true });
  } catch {
    res.status(400).json({ message: 'Token expired or invalid' });
  }
});

// PATCH /api/auth/deactivate — disable account (reversible via support)
router.patch('/deactivate', authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/auth/account — permanently delete account + all sessions + cloudinary avatar
router.delete('/account', authMiddleware, async (req, res) => {
  try {
    const InterviewSession = require('../models/InterviewSession');
    const Payment          = require('../models/Payment');
    const { deleteFile }   = require('../services/cloudinaryService');

    // Delete Cloudinary avatar if exists
    if (req.user.avatarPublicId) {
      await deleteFile(req.user.avatarPublicId).catch(() => {});
    }

    await InterviewSession.deleteMany({ user: req.user._id });
    await Payment.deleteMany({ user: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
