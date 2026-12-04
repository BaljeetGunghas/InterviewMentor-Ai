const router = require('express').Router();

// GET /api/config — public feature flags for frontend
router.get('/', (req, res) => {
  res.json({
    anamEnabled:       process.env.ENABLE_ANAM === 'true',
    elevenLabsEnabled: process.env.ENABLE_ELEVENLABS === 'true',
  });
});

module.exports = router;
