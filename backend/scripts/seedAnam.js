require('dotenv').config();
const https    = require('https');
const mongoose = require('mongoose');
const AnamPersona = require('../models/AnamPersona');

const fetchAvatarImage = (avatarId) => new Promise((resolve) => {
  if (!avatarId) return resolve('');
  const options = {
    hostname: 'api.anam.ai',
    path:     `/v1/avatars/${avatarId}`,
    headers:  { Authorization: `Bearer ${process.env.ANAM_API_KEY}` },
  };
  https.get(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try { resolve(JSON.parse(data).imageUrl || ''); }
      catch { resolve(''); }
    });
  }).on('error', () => resolve(''));
});

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const [alexImage, sarahImage] = await Promise.all([
    fetchAvatarImage('8a339c9f-0666-46bd-ab27-e90acd0409dc'),  // male
    fetchAvatarImage('5e96a4a4-4a1d-4ead-a5c9-122627d91655'),  // female
  ]);

  console.log('Alex imageUrl:', alexImage);
  console.log('Sarah imageUrl:', sarahImage);

  const personas = [
    {
      name:        'Alex',
      personaId:   '5522cba2-9d66-4aa6-8db2-c4416364c1cf',
      avatarId:    '8a339c9f-0666-46bd-ab27-e90acd0409dc',
      avatar:      alexImage,
      voiceId:     'TxGEqnHWrfWFTfGW9XjX',
      voiceName:   'Josh',
      description: 'Friendly senior software engineer with 10+ years of experience.',
      gender:      'male',
      isDefault:   true,
      isActive:    true,
      sortOrder:   1,
    },
    {
      name:        'Sarah',
      personaId:   '67fec4de-f95e-4880-ac71-1c41543ea89b',
      avatarId:    '5e96a4a4-4a1d-4ead-a5c9-122627d91655',
      avatar:      sarahImage,
      voiceId:     '21m00Tcm4TlvDq8ikWAM',
      voiceName:   'Rachel',
      description: 'Experienced tech lead specialising in system design and problem-solving.',
      gender:      'female',
      isDefault:   false,
      isActive:    true,
      sortOrder:   2,
    },
  ];

  await AnamPersona.deleteMany({});
  await AnamPersona.insertMany(personas);
  console.log('✅ Anam personas seeded (male + female)');
  process.exit(0);
})();
