const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  value:       { type: String, required: true, unique: true }, // 'frontend', 'backend', etc.
  label:       { type: String, required: true },               // 'Frontend Developer'
  description: { type: String, default: '' },
  icon:        { type: String, default: '' },                  // emoji or icon name
  topics:      [String],                                       // key topics covered
  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
