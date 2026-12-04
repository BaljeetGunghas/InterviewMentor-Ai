const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    if (!req.user.isActive) return res.status(403).json({ message: 'Account deactivated' });

    // Auto-downgrade if premium plan has expired
    if (req.user.plan === 'premium' && req.user.planExpiresAt && req.user.planExpiresAt < new Date()) {
      req.user = await User.findByIdAndUpdate(
        req.user._id,
        { plan: 'free', sessionsLimit: 3, planExpiresAt: null },
        { new: true }
      ).select('-password');
    }

    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};
