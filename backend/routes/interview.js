const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const InterviewSession = require('../models/InterviewSession');
const User = require('../models/User');
const { generateQuestions, scoreAnswer, summarizeSession } = require('../services/geminiService');

// POST /api/interview/start
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { role, difficulty, questionCount = 5 } = req.body;
    if (!role) return res.status(400).json({ message: 'Role is required' });

    const user = await User.findById(req.user._id);
    if (user.plan === 'free' && user.sessionsUsed >= user.sessionsLimit) {
      return res.status(403).json({ message: 'Session limit reached. Upgrade to Premium for unlimited interviews.' });
    }

    // Generate all questions upfront
    const questions = await generateQuestions(role, difficulty || 'medium', questionCount);

    const session = await InterviewSession.create({
      user: req.user._id,
      role,
      difficulty: difficulty || 'medium',
      questions,
    });

    // Increment sessionsUsed
    await User.findByIdAndUpdate(req.user._id, { $inc: { sessionsUsed: 1 } });

    res.status(201).json({ sessionId: session._id, questions, role, difficulty: session.difficulty });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/interview/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/:id/answer  — submit answer for current question
router.post('/:id/answer', authMiddleware, async (req, res) => {
  try {
    const { answer, questionIndex } = req.body;
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status !== 'active') return res.status(400).json({ message: 'Session is not active' });

    const question = session.questions[questionIndex];
    if (!question) return res.status(400).json({ message: 'Invalid question index' });

    // Score the answer with Gemini
    const evaluation = await scoreAnswer(question, answer || '', session.role, session.difficulty);

    const answerEntry = {
      questionIndex,
      question,
      answer: answer || '',
      score: evaluation.score,
      feedback: evaluation.feedback,
      keywords: evaluation.keywords || [],
      answeredAt: new Date(),
    };

    // Replace or push
    const existing = session.answers.findIndex(a => a.questionIndex === questionIndex);
    if (existing >= 0) session.answers[existing] = answerEntry;
    else session.answers.push(answerEntry);

    session.currentIndex = questionIndex + 1;
    await session.save();

    res.json({ evaluation, currentIndex: session.currentIndex });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/:id/end
router.post('/:id/end', authMiddleware, async (req, res) => {
  try {
    const { duration } = req.body;
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const scores = session.answers.map(a => a.score).filter(s => s !== null);
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0;
    const totalScore = Math.round(avgScore * 10);

    // Generate summary
    let summary = null;
    try {
      summary = await summarizeSession(session.role, session.difficulty, session.answers);
    } catch (_) {}

    session.status = 'completed';
    session.endedAt = new Date();
    session.duration = duration || 0;
    session.avgScore = avgScore;
    session.totalScore = totalScore;
    if (summary) {
      session.overallGrade = summary.overallGrade;
      session.strongTopics = summary.strongTopics;
      session.weakTopics = summary.weakTopics;
      session.advice = summary.advice;
    }
    await session.save();

    res.json({ session, summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/interview  — user's session history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { role, difficulty, status, page = 1, limit = 10 } = req.query;
    const filter = { user: req.user._id };
    if (role) filter.role = role;
    if (difficulty) filter.difficulty = difficulty;
    if (status) filter.status = status;

    const sessions = await InterviewSession.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-answers -questions');

    const total = await InterviewSession.countDocuments(filter);
    res.json({ sessions, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
