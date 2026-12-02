const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true },
  avatar:        { type: String, default: '' },
  plan:          { type: String, enum: ['free', 'premium'], default: 'free' },
  sessionsUsed:  { type: Number, default: 0 },
  sessionsLimit: { type: Number, default: 3 },
  preferredRole: { type: String, default: 'frontend' },
  isVerified:    { type: Boolean, default: false },
  lastLogin:     { type: Date },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
