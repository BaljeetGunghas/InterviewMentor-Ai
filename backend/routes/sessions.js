const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const Session = require('../models/Session');

// GET /api/sessions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user._id }).sort({ createdAt: -1 }).select('-questions');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/sessions/stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user._id, status: 'completed' });
    const avgScore = sessions.length ? Math.round(sessions.reduce((a, s) => a + s.overallScore, 0) / sessions.length) : 0;
    res.json({ totalSessions: sessions.length, avgScore, sessionsUsed: req.user.sessionsUsed, plan: req.user.plan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/sessions/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/sessions/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Session.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
