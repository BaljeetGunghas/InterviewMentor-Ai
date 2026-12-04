const router = require('express').Router();
const https  = require('https');
const AnamPersona    = require('../models/AnamPersona');
const authMiddleware = require('../middleware/auth');

const fetchFromAnam = (path) => new Promise((resolve, reject) => {
  const options = {
    hostname: 'api.anam.ai',
    path,
    headers: { Authorization: `Bearer ${process.env.ANAM_API_KEY}` },
  };
  https.get(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
  }).on('error', reject);
});

// GET /api/anam/personas — all active personas (public)
router.get('/personas', async (req, res) => {
  try {
    const personas = await AnamPersona.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .select('-__v');
    res.json(personas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/anam/default — get default persona
router.get('/default', async (req, res) => {
  try {
    const persona = await AnamPersona.findOne({ isDefault: true, isActive: true })
      ?? await AnamPersona.findOne({ isActive: true }).sort({ sortOrder: 1 });
    if (!persona) return res.status(404).json({ message: 'No persona configured' });
    res.json(persona);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/anam/avatar-media/:avatarId — fresh imageUrl + videoUrl (auth required)
router.get('/avatar-media/:avatarId', authMiddleware, async (req, res) => {
  try {
    const data = await fetchFromAnam(`/v1/avatars/${req.params.avatarId}`);
    res.json({ imageUrl: data.imageUrl || '', videoUrl: data.videoUrl || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
