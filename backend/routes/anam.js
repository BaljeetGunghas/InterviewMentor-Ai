const router       = require('express').Router();
const https        = require('https');
const AnamPersona  = require('../models/AnamPersona');
const AnamSession  = require('../models/AnamSession');
const authMiddleware = require('../middleware/auth');
const { logApi }   = require('../utils/apiLogger');

/* ── Anam API helper ─────────────────────────────────────────────────── */
const fetchFromAnam = (path, method = 'GET', body = null) => new Promise((resolve, reject) => {
  const payload = body ? JSON.stringify(body) : null;
  const options = {
    hostname: 'api.anam.ai',
    path,
    method,
    headers: {
      Authorization: `Bearer ${process.env.ANAM_API_KEY}`,
      'Content-Type': 'application/json',
      ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
    },
  };
  const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
      catch (e) { reject(new Error(`Anam parse error: ${data}`)); }
    });
  });
  req.on('error', reject);
  if (payload) req.write(payload);
  req.end();
});

/* ── GET /api/anam/personas ──────────────────────────────────────────── */
router.get('/personas', async (req, res) => {
  try {
    const personas = await AnamPersona.find({ isActive: true })
      .sort({ sortOrder: 1 }).select('-__v');
    res.json(personas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/anam/default ───────────────────────────────────────────── */
router.get('/default', async (req, res) => {
  try {
    const persona = await AnamPersona.findOne({ isDefault: true, isActive: true })
      ?? await AnamPersona.findOne({ isActive: true }).sort({ sortOrder: 1 });
    if (!persona) return res.status(404).json({ message: 'No persona configured' });

    const result = persona.toObject();

    if (process.env.ENABLE_ANAM === 'true' && persona.avatarId) {
      const start = Date.now();
      try {
        const { body } = await fetchFromAnam(`/v1/avatars/${persona.avatarId}`);
        result.imageUrl = body.imageUrl || persona.avatar || '';
        result.videoUrl = body.idleVideoUrl || body.videoUrl || null;
        await logApi({ service: 'anam', action: 'getAvatarMedia',
          endpoint: `/v1/avatars/${persona.avatarId}`, method: 'GET',
          duration: Date.now() - start, success: true });
      } catch (e) {
        result.videoUrl = null;
        await logApi({ service: 'anam', action: 'getAvatarMedia',
          endpoint: `/v1/avatars/${persona.avatarId}`, method: 'GET',
          duration: Date.now() - start, success: false, error: e.message });
      }
    } else {
      result.videoUrl = null;
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/anam/random — pick a random active persona ────────────── */
router.get('/random', async (req, res) => {
  try {
    const personas = await AnamPersona.find({ isActive: true });
    if (!personas.length) return res.status(404).json({ message: 'No persona configured' });

    const persona = personas[Math.floor(Math.random() * personas.length)];
    const result  = persona.toObject();

    if (process.env.ENABLE_ANAM === 'true' && persona.avatarId) {
      const start = Date.now();
      try {
        const { body } = await fetchFromAnam(`/v1/avatars/${persona.avatarId}`);
        result.imageUrl = body.imageUrl || persona.avatar || '';
        result.videoUrl = body.idleVideoUrl || body.videoUrl || null;
        await logApi({ service: 'anam', action: 'getAvatarMedia',
          endpoint: `/v1/avatars/${persona.avatarId}`, method: 'GET',
          duration: Date.now() - start, success: true });
      } catch (e) {
        result.videoUrl = null;
        await logApi({ service: 'anam', action: 'getAvatarMedia',
          endpoint: `/v1/avatars/${persona.avatarId}`, method: 'GET',
          duration: Date.now() - start, success: false, error: e.message });
      }
    } else {
      result.videoUrl = null;
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/anam/session — create Anam session token ─────────────── */
router.post('/session', authMiddleware, async (req, res) => {
  try {
    if (process.env.ENABLE_ANAM !== 'true')
      return res.status(503).json({ message: 'Anam is disabled' });

    const { personaId, interviewSessionId } = req.body;
    if (!personaId) return res.status(400).json({ message: 'personaId required' });

    // Reuse active non-expired token for same user + persona if < 50 min old
    const existing = await AnamSession.findOne({
      user: req.user._id, personaId, status: 'active',
      expiresAt: { $gt: new Date(Date.now() + 10 * 60 * 1000) }, // >10 min left
    }).sort({ createdAt: -1 });
    if (existing) {
      return res.json({
        sessionToken: existing.sessionToken,
        sessionUrl:   existing.sessionUrl,
        expiresAt:    existing.expiresAt,
        reused: true,
      });
    }

    const start = Date.now();
    // Call Anam API to create session token
    const { status, body } = await fetchFromAnam('/v1/auth/session-token', 'POST', { personaId });

    await logApi({
      service: 'anam', action: 'createSessionToken',
      endpoint: '/v1/auth/session-token', method: 'POST',
      statusCode: status, duration: Date.now() - start,
      success: status < 300, userId: req.user._id,
      error: status >= 300 ? JSON.stringify(body) : null,
    });

    if (status >= 300) {
      return res.status(status).json({ message: body.message || 'Anam session error', detail: body });
    }

    const sessionToken = body.sessionToken || body.token;
    const sessionUrl   = body.url || null;
    const expiresAt    = body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 60 * 60 * 1000);

    // Persist to AnamSession collection
    const anamSession = await AnamSession.create({
      user:             req.user._id,
      interviewSession: interviewSessionId || null,
      personaId,
      sessionToken,
      sessionUrl,
      expiresAt,
    });

    res.json({ sessionToken, sessionUrl, expiresAt, anamSessionId: anamSession._id });
  } catch (err) {
    await logApi({ service: 'anam', action: 'createSessionToken', success: false,
      error: err.message, userId: req.user._id });
    res.status(500).json({ message: err.message });
  }
});

/* ── PATCH /api/anam/session/:id/end ─────────────────────────────────── */
router.patch('/session/:id/end', authMiddleware, async (req, res) => {
  try {
    const session = await AnamSession.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: 'ended', endedAt: new Date() },
      { new: true }
    );
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ ended: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/anam/sessions — user's Anam session history ───────────── */
router.get('/sessions', authMiddleware, async (req, res) => {
  try {
    const sessions = await AnamSession.find({ user: req.user._id })
      .sort({ createdAt: -1 }).limit(20)
      .populate('interviewSession', 'role difficulty status');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/anam/avatar-media/:avatarId ───────────────────────────── */
router.get('/avatar-media/:avatarId', authMiddleware, async (req, res) => {
  try {
    const start = Date.now();
    const { body } = await fetchFromAnam(`/v1/avatars/${req.params.avatarId}`);
    await logApi({ service: 'anam', action: 'getAvatarMedia',
      endpoint: `/v1/avatars/${req.params.avatarId}`, duration: Date.now() - start,
      success: true, userId: req.user._id });
    res.json({ imageUrl: body.imageUrl || '', videoUrl: body.idleVideoUrl || body.videoUrl || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
