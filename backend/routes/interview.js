const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const planGuard = require('../middleware/planGuard');
const Session = require('../models/Session');
const User = require('../models/User');
const geminiService = require('../services/geminiService');

// POST /api/interview/start
router.post('/start', authMiddleware, planGuard, async (req, res) => {
  try {
    const { role, difficulty, totalQuestions } = req.body;
    const session = await Session.create({ userId: req.user._id, role, difficulty, totalQuestions });

    const question = await geminiService.generateQuestion(role, difficulty, []);
    await User.findByIdAndUpdate(req.user._id, { $inc: { sessionsUsed: 1 } });

    res.status(201).json({ sessionId: session._id, question });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/answer
router.post('/answer', authMiddleware, async (req, res) => {
  try {
    const { sessionId, questionText, answerText } = req.body;
    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const evaluation = await geminiService.evaluateAnswer(questionText, answerText, session.role);
    const qEntry = { questionText, answerText, ...evaluation, answeredAt: new Date() };
    session.questions.push(qEntry);
    await session.save();

    const isLast = session.questions.length >= session.totalQuestions;
    let nextQuestion = null;
    if (!isLast) {
      const asked = session.questions.map(q => q.questionText);
      nextQuestion = await geminiService.generateQuestion(session.role, session.difficulty, asked);
    }

    res.json({ ...evaluation, nextQuestion, isLast });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/end
router.post('/end', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const scores = session.questions.map(q => q.score);
    session.overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    session.grade = session.overallScore >= 85 ? 'A' : session.overallScore >= 70 ? 'B' : session.overallScore >= 55 ? 'C' : 'D';

    const summary = await geminiService.summarizeSession(session.questions, session.role);
    session.summary = summary.advice;
    session.strongTopics = summary.strongTopics;
    session.weakTopics = summary.weakTopics;
    session.status = 'completed';
    session.completedAt = new Date();
    await session.save();

    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/interview/anam-token
router.get('/anam-token', authMiddleware, (req, res) => {
  res.json({ apiKey: process.env.ANAM_API_KEY, personaId: process.env.ANAM_PERSONA_ID });
});

module.exports = router;
