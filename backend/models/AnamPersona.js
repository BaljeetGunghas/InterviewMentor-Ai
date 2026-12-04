const mongoose = require('mongoose');

const anamPersonaSchema = new mongoose.Schema({
  name:        { type: String, required: true },          // e.g. "Alex", "Sarah"
  personaId:   { type: String, required: true, unique: true }, // Anam persona ID
  voiceId:     { type: String, default: '' },             // ElevenLabs voice ID
  voiceName:   { type: String, default: '' },             // e.g. "Rachel", "Josh"
  description: { type: String, default: '' },             // e.g. "Friendly senior engineer"
  avatar:      { type: String, default: '' },             // preview image URL
  gender:      { type: String, enum: ['male', 'female'], default: 'male' },
  isDefault:   { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('AnamPersona', anamPersonaSchema);
