const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true },
  avatar:        { type: String, default: '' },
  avatarPublicId: { type: String, default: '' },
  plan:          { type: String, enum: ['free', 'premium'], default: 'free' },
  sessionsUsed:  { type: Number, default: 0 },
  sessionsLimit: { type: Number, default: 3 },
  role:          { type: String, default: 'fullstack' },
  preferredRole: { type: String, default: 'frontend' },
  isVerified:    { type: Boolean, default: false },
  isActive:      { type: Boolean, default: true },
  planExpiresAt: { type: Date, default: null },
  lastLogin:     { type: Date },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
