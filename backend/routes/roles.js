const router = require('express').Router();
const Role   = require('../models/Role');
const auth   = require('../middleware/auth');
const { invalidateCache } = require('../utils/roleConfig');

/* ── GET /api/roles — public: list active roles ───────────────────── */
router.get('/', async (req, res) => {
  try {
    const roles = await Role.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .select('-__v');
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/roles/:value — public: single role detail ──────────── */
router.get('/:value', async (req, res) => {
  try {
    const role = await Role.findOne({ value: req.params.value }).select('-__v');
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.json(role);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── POST /api/roles — admin: create role ─────────────────────────── */
router.post('/', auth, async (req, res) => {
  try {
    const role = await Role.create(req.body);
    invalidateCache();
    res.status(201).json(role);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ── PUT /api/roles/:value — admin: update role ───────────────────── */
router.put('/:value', auth, async (req, res) => {
  try {
    const role = await Role.findOneAndUpdate(
      { value: req.params.value },
      req.body,
      { new: true, runValidators: true }
    );
    if (!role) return res.status(404).json({ message: 'Role not found' });
    invalidateCache(); // force next AI call to reload fresh skills
    res.json(role);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ── DELETE /api/roles/:value — admin: deactivate role ───────────── */
router.delete('/:value', auth, async (req, res) => {
  try {
    await Role.findOneAndUpdate({ value: req.params.value }, { isActive: false });
    invalidateCache();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
