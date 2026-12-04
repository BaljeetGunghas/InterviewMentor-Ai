require('dotenv').config();
const path      = require('path');
const mongoose  = require('mongoose');
const cloudinary = require('cloudinary').v2;
const AnamPersona = require('../models/AnamPersona');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Map persona name → local image file (put files in scripts/avatars/)
const AVATARS = {
  'Alex':  path.join(__dirname, 'avatars', 'alex.png'),
  'Sarah': path.join(__dirname, 'avatars', 'sarah.png'),
};

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const [name, filePath] of Object.entries(AVATARS)) {
    const persona = await AnamPersona.findOne({ name });
    if (!persona) { console.log(`⚠ Persona "${name}" not found`); continue; }

    try {
      const result = await cloudinary.uploader.upload(filePath, {
        folder:         `${process.env.CLOUDINARY_FOLDER}/personas`,
        public_id:      `persona_${name.toLowerCase()}`,
        overwrite:      true,
        transformation: [{ width: 600, height: 800, crop: 'fill', gravity: 'face', quality: 'auto', fetch_format: 'auto' }],
      });

      await AnamPersona.findByIdAndUpdate(persona._id, { avatar: result.secure_url });
      console.log(`✅ ${name}: ${result.secure_url}`);
    } catch (err) {
      console.error(`❌ ${name}:`, err.message);
    }
  }

  process.exit(0);
})();
