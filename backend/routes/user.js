const router = require('express').Router();
const multer = require('multer');
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const { uploadBuffer, deleteFile } = require('../services/cloudinaryService');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// PUT /api/user/profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, role, preferredRole } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, role: role || preferredRole },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/user/avatar  — multipart/form-data, field: "avatar"
router.put('/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });

    // Delete old avatar from Cloudinary if one exists
    const existing = await User.findById(req.user._id).select('avatarPublicId');
    if (existing?.avatarPublicId) {
      await deleteFile(existing.avatarPublicId).catch(() => {});
    }

    const { url, publicId } = await uploadBuffer(req.file.buffer, req.file.mimetype, 'avatars');

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: url, avatarPublicId: publicId },
      { new: true }
    ).select('-password');

    res.json({ avatar: user.avatar, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/user/password
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(currentPassword || oldPassword)))
      return res.status(400).json({ message: 'Incorrect current password' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/user/account
router.delete('/account', authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
