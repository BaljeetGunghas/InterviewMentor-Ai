const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FOLDER = process.env.CLOUDINARY_FOLDER || 'InterviewMentor-ai';

/**
 * Upload a file buffer or local path to Cloudinary
 * @param {string} filePathOrBuffer - local file path or base64 data URI
 * @param {string} subfolder - e.g. 'avatars', 'reports'
 * @returns {Promise<{ url: string, publicId: string }>}
 */
const uploadFile = async (filePathOrBuffer, subfolder = 'misc') => {
  const result = await cloudinary.uploader.upload(filePathOrBuffer, {
    folder: `${FOLDER}/${subfolder}`,
    resource_type: 'auto',
  });
  return { url: result.secure_url, publicId: result.public_id };
};

/**
 * Delete a file from Cloudinary by public ID
 */
const deleteFile = async (publicId) => {
  return await cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadFile, deleteFile };
