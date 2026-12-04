const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  value:            { type: String, required: true, unique: true }, // 'frontend', 'backend', etc.
  label:            { type: String, required: true },               // 'Frontend Developer'
  description:      { type: String, default: '' },
  icon:             { type: String, default: '' },                  // emoji or icon name
  topics:           [String],                                       // short topic tags (for UI display)

  // ── AI question generation ──────────────────────────────────────────
  skills:           [String], // detailed skill descriptions sent to AI (10-15 items)
  codingTopics:     [String], // coding challenge seeds (e.g. "Implement a debounce function")
  behavioralTopics: [String], // behavioral/situational seeds (STAR-method prompts)

  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
