const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FOLDER = process.env.CLOUDINARY_FOLDER || 'InterviewMentor-ai';

/**
 * Upload from local path or base64 data URI
 */
const uploadFile = async (filePathOrBuffer, subfolder = 'misc') => {
  const result = await cloudinary.uploader.upload(filePathOrBuffer, {
    folder: `${FOLDER}/${subfolder}`,
    resource_type: 'auto',
  });
  return { url: result.secure_url, publicId: result.public_id };
};

/**
 * Upload from a Buffer (e.g. multer memoryStorage)
 */
const uploadBuffer = (buffer, mimetype, subfolder = 'misc') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${FOLDER}/${subfolder}`,
        resource_type: 'image',
        format: mimetype.split('/')[1] || 'jpg',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};

/**
 * Delete a file from Cloudinary by public ID
 */
const deleteFile = async (publicId) => {
  return await cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadFile, uploadBuffer, deleteFile };
