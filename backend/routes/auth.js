const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const validate = (rules) => async (req, res, next) => {
  await Promise.all(rules.map(r => r.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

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
      res.status(201).json({
        token,
        user: { _id: user._id, name, email, role: user.role, plan: user.plan, sessionsUsed: 0, sessionsLimit: 3 },
      });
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
      res.json({
        token,
        user: { _id: user._id, name: user.name, email, role: user.role, plan: user.plan, sessionsUsed: user.sessionsUsed, sessionsLimit: user.sessionsLimit, avatar: user.avatar },
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req, res) => res.json({ success: true }));

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => res.json(req.user));

module.exports = router;
