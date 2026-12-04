const router = require('express').Router();
const https  = require('https');
const authMiddleware = require('../middleware/auth');
const AnamPersona    = require('../models/AnamPersona');

// POST /api/tts/speak
router.post('/speak', authMiddleware, async (req, res) => {
  const { text, personaId } = req.body;
  if (!text) return res.status(400).json({ message: 'Text required' });

  try {
    // Get voiceId from persona or use default
    const persona = personaId
      ? await AnamPersona.findOne({ personaId })
      : await AnamPersona.findOne({ isDefault: true, isActive: true });
    const voiceId = persona?.voiceId || '21m00Tcm4TlvDq8ikWAM';

    if (process.env.ENABLE_ELEVENLABS !== 'true' || !process.env.ELEVENLABS_API_KEY) {
      return res.status(503).json({ message: 'ElevenLabs disabled', fallback: true });
    }

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${voiceId}`,
      method: 'POST',
      headers: {
        'xi-api-key':   process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
        'Accept':       'audio/mpeg',
      },
    };

    const elReq = https.request(options, (elRes) => {
      if (elRes.statusCode !== 200) {
        // Credits expired or error — tell frontend to fallback
        return res.status(503).json({ message: 'ElevenLabs unavailable', fallback: true });
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      elRes.pipe(res);
    });

    elReq.on('error', () =>
      res.status(503).json({ message: 'ElevenLabs unavailable', fallback: true })
    );

    elReq.write(JSON.stringify({
      text,
      model_id: 'eleven_monolingual_v1',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }));
    elReq.end();

  } catch (err) {
    res.status(503).json({ message: err.message, fallback: true });
  }
});

module.exports = router;
