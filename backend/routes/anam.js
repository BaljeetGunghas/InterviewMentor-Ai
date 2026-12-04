const router = require('express').Router();
const AnamPersona = require('../models/AnamPersona');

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

module.exports = router;
