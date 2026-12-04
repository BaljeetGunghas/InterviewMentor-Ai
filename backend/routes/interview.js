const router          = require('express').Router();
const authMiddleware  = require('../middleware/auth');
const InterviewSession = require('../models/InterviewSession');
const SessionFeedback  = require('../models/SessionFeedback');
const User             = require('../models/User');
const { generateNextQuestion, scoreAnswer, summarizeSession, generateHint } = require('../services/geminiService');
const { withLog, logApi } = require('../utils/apiLogger');

/* ── POST /api/interview/start ───────────────────────────────────────── */
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { role, difficulty } = req.body;
    // accept both totalQuestions (frontend) and questionCount (legacy)
    const count = req.body.totalQuestions || req.body.questionCount || 5;
    if (!role) return res.status(400).json({ message: 'Role is required' });

    const user = await User.findById(req.user._id);
    if (user.plan === 'free' && user.sessionsUsed >= user.sessionsLimit)
      return res.status(403).json({ message: 'Session limit reached. Upgrade to Premium.' });

    // Create session immediately — questions are streamed on demand
    const session = await InterviewSession.create({
      user: req.user._id, role,
      difficulty:     difficulty || 'medium',
      questions:      [],
      totalQuestions: count,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { sessionsUsed: 1 } });

    res.status(201).json({
      sessionId: session._id, questions: [],
      role, difficulty: session.difficulty, totalQuestions: count,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/interview/:id ──────────────────────────────────────────── */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Merge per-question strengths/improvements from SessionFeedback
    const feedbacks = await SessionFeedback.find({ session: session._id, user: req.user._id })
      .select('questionIndex strengths improvements').lean();
    const feedbackMap = Object.fromEntries(feedbacks.map(f => [f.questionIndex, f]));

    const obj = session.toObject();
    obj.answers = (obj.answers || []).map(a => ({
      ...a,
      strengths:    feedbackMap[a.questionIndex]?.strengths    || [],
      improvements: feedbackMap[a.questionIndex]?.improvements || [],
    }));

    res.json(obj);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/interview/hint ────────────────────────────────────────── */
router.post('/hint', authMiddleware, async (req, res) => {
  try {
    const { question, role, difficulty } = req.body;
    if (!question) return res.status(400).json({ message: 'Question required' });
    const hint = await withLog(
      { service: 'groq', action: 'generateHint', userId: req.user._id,
        metadata: { role: role || 'general', difficulty: difficulty || 'medium', question: question.slice(0, 200) } },
      () => generateHint(question, role || 'general', difficulty || 'medium')
    );
    res.json({ hint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/interview/:id/answer ─────────────────────────────────── */
router.post('/:id/answer', authMiddleware, async (req, res) => {
  try {
    const { answer, questionIndex } = req.body;
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status !== 'active') return res.status(400).json({ message: 'Session is not active' });

    const question = session.questions[questionIndex];
    if (!question) return res.status(400).json({ message: 'Invalid question index' });

    // Score with Gemini + log
    const evaluation = await withLog(
      { service: 'groq', action: 'scoreAnswer', userId: req.user._id,
        sessionId: session._id,
        metadata: { questionIndex, role: session.role, difficulty: session.difficulty,
          question: question.slice(0, 200), answerLength: (answer || '').length } },
      () => scoreAnswer(question, answer || '', session.role, session.difficulty)
    );

    // Save to InterviewSession.answers (for session summary)
    const answerEntry = {
      questionIndex, question, answer: answer || '',
      score: evaluation.score, feedback: evaluation.feedback,
      keywords: evaluation.keywords || [], answeredAt: new Date(),
    };
    const existing = session.answers.findIndex(a => a.questionIndex === questionIndex);
    if (existing >= 0) session.answers[existing] = answerEntry;
    else session.answers.push(answerEntry);
    session.currentIndex = questionIndex + 1;

    // Save to SessionFeedback collection (separate collection)
    await SessionFeedback.findOneAndUpdate(
      { user: req.user._id, session: session._id, questionIndex },
      {
        user: req.user._id, session: session._id, questionIndex,
        question, answer: answer || '',
        score:        evaluation.score,
        feedback:     evaluation.feedback,
        strengths:    evaluation.strengths    || [],
        improvements: evaluation.improvements || [],
        keywords:     evaluation.keywords     || [],
        answeredAt:   new Date(),
      },
      { upsert: true, new: true }
    );

    const totalQ = session.totalQuestions || 5;
    const nextIndex = questionIndex + 1;

    await session.save();

    res.json({
      evaluation,
      currentIndex: session.currentIndex,
      isLast: nextIndex >= totalQ,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/interview/:id/end ─────────────────────────────────────── */
router.post('/:id/end', authMiddleware, async (req, res) => {
  try {
    const { duration } = req.body;
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const scores     = session.answers.map(a => a.score).filter(s => s !== null);
    const avgScore   = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0;
    const totalScore = Math.round(avgScore * 10);

    session.status   = 'completed';
    session.endedAt  = new Date();
    session.duration = duration || 0;
    session.avgScore = avgScore;
    session.totalScore = totalScore;
    await session.save();

    res.json({ sessionId: session._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/interview/:id/summary — generate AI feedback ─────────── */
router.post('/:id/summary', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Return cached if already generated
    if (session.overallGrade) {
      return res.json({
        overallGrade: session.overallGrade,
        strongTopics: session.strongTopics,
        weakTopics:   session.weakTopics,
        advice:       session.advice,
        avgScore:     session.avgScore,
      });
    }

    const summary = await withLog(
      { service: 'groq', action: 'summarizeSession', userId: req.user._id, sessionId: session._id,
        metadata: { role: session.role, difficulty: session.difficulty, answerCount: session.answers.length } },
      () => summarizeSession(session.role, session.difficulty, session.answers)
    );

    // Use findOneAndUpdate + $set to avoid Mongoose version conflicts
    await InterviewSession.findOneAndUpdate(
      { _id: session._id },
      { $set: {
          overallGrade: summary.overallGrade,
          strongTopics: summary.strongTopics,
          weakTopics:   summary.weakTopics,
          advice:       summary.advice,
        }
      }
    );

    res.json({ ...summary, avgScore: session.avgScore });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/interview/:id/stream-question?index=N ─────────────────── */
router.get('/:id/stream-question', authMiddleware, async (req, res) => {
  const index = parseInt(req.query.index) || 0;

  // Set SSE headers immediately
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) { send({ error: 'Session not found' }); return res.end(); }

    // Question already cached — return immediately
    if (session.questions[index]) {
      send({ done: true, question: session.questions[index] });
      return res.end();
    }

    const start = Date.now();

    try {
      // Generate full question, then drip words for typing effect
      const { question: fullQuestion, __meta, questionType, skillArea } = await generateNextQuestion(
        session.role, session.difficulty, index,
        session.questions.filter(Boolean),
        session.totalQuestions
      );

      const words = fullQuestion.split(' ');
      for (const word of words) {
        send({ chunk: word + ' ' });
        await new Promise(r => setTimeout(r, 35));
      }

      // Cache in session
      session.questions[index] = fullQuestion;
      // Store question metadata
      if (!session.questionMeta) session.questionMeta = [];
      session.questionMeta[index] = { type: questionType, skill: skillArea };
      session.markModified('questionMeta');
      await session.save();

      await logApi({
        service: 'groq', action: 'streamQuestion', userId: req.user._id,
        sessionId: session._id, duration: Date.now() - start, success: true,
        metadata: { index, questionType, skillArea, role: session.role, difficulty: session.difficulty, ...__meta },
      });

      send({ done: true, question: fullQuestion, questionType, skillArea });
    } catch (err) {
      await logApi({
        service: 'groq', action: 'streamQuestion', userId: req.user._id,
        sessionId: session._id, duration: Date.now() - start, success: false,
        error: err.message, metadata: { index },
      });
      send({ error: err.message });
    }
  } catch (err) {
    send({ error: err.message });
  }

  res.end();
});

/* ── GET /api/interview — user's session history ─────────────────────── */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { role, difficulty, status, page = 1, limit = 10 } = req.query;
    const filter = { user: req.user._id };
    if (role)       filter.role = role;
    if (difficulty) filter.difficulty = difficulty;
    if (status)     filter.status = status;

    const rawSessions = await InterviewSession.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-questions');

    // Replace full answers array with just the count to keep payload small
    const sessions = rawSessions.map(s => {
      const obj = s.toObject();
      obj.answeredCount = obj.answers?.length ?? 0;
      delete obj.answers;
      return obj;
    });

    const total = await InterviewSession.countDocuments(filter);
    res.json({ sessions, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
