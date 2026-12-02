const { PLAN_LIMITS } = require('../config/constants');

module.exports = (req, res, next) => {
  const { plan, sessionsUsed, sessionsLimit } = req.user;
  if (plan === 'free' && sessionsUsed >= sessionsLimit) {
    return res.status(403).json({
      message: 'Free session limit reached. Upgrade to Premium.',
      upgrade: true,
    });
  }
  next();
};
