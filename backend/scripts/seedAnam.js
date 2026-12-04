require('dotenv').config();
const mongoose = require('mongoose');
const AnamPersona = require('../models/AnamPersona');

const personas = [
  {
    name:        'Alex',
    personaId:   process.env.ANAM_PERSONA_ID_MALE,
    voiceId:     process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM',
    voiceName:   'Josh',
    description: 'Friendly senior software engineer with 10+ years of experience.',
    gender:      'male',
    isDefault:   true,
    isActive:    true,
    sortOrder:   1,
  },
  {
    name:        'Sarah',
    personaId:   process.env.ANAM_PERSONA_ID_FEMALE,
    voiceId:     process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM',
    voiceName:   'Rachel',
    description: 'Experienced tech lead specialising in system design and problem-solving.',
    gender:      'female',
    isDefault:   false,
    isActive:    true,
    sortOrder:   2,
  },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await AnamPersona.deleteMany({});
  await AnamPersona.insertMany(personas);
  console.log('✅ Anam personas seeded (male + female)');
  process.exit(0);
})();
