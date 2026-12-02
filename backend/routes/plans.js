const router = require('express').Router();
const Plan = require('../models/Plan');

// GET /api/plans  — public, used on landing page + upgrade page
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1 });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
