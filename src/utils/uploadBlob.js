const { put } = require('@vercel/blob');
const path = require('path');

/**
 * Upload file ke Vercel Blob Storage
 * @param {Object} file - Object req.file dari multer (memoryStorage)
 * @returns {Promise<string|null>} - URL dari file yang diupload, atau null
 */
async function uploadFile(file) {
  if (!file) return null;
  
  try {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    
    // Upload ke Vercel Blob
    const { url } = await put(uniqueName, file.buffer, {
      access: 'public',
      contentType: file.mimetype,
    });
    
    return url;
  } catch (error) {
    console.error('Error uploading to Vercel Blob:', error);
    throw new Error('Gagal mengupload gambar ke cloud storage');
  }
}

module.exports = { uploadFile };
