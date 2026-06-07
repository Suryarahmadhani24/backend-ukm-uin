const fs = require('fs');
const path = require('path');

let put;
try {
  // Coba import @vercel/blob jika tersedia
  put = require('@vercel/blob').put;
} catch (e) {
  // Jika tidak terinstall, abaikan (akan pakai fallback lokal)
}

/**
 * Upload file ke Vercel Blob (jika di Vercel/ada token) atau ke server lokal
 * @param {Object} file - Object req.file dari multer (memoryStorage)
 * @returns {Promise<string|null>} - URL/Path dari file yang diupload, atau null
 */
async function uploadFile(file) {
  if (!file) return null;

  const hasBlobToken = !!process.env.BLOB_READ_WRITE_TOKEN;
  const isVercel = !!process.env.VERCEL;

  // Gunakan Vercel Blob jika berjalan di Vercel ATAU jika ada token Vercel Blob & package terinstall
  if (put && (isVercel || hasBlobToken)) {
    try {
      console.log('☁️ Uploading to Vercel Blob Storage...');
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      
      let url;
      try {
        const result = await put(uniqueName, file.buffer, {
          access: 'public',
          contentType: file.mimetype,
        });
        url = result.url;
      } catch (publicErr) {
        if (publicErr.message && publicErr.message.includes('private store')) {
          console.log('🔒 Vercel Blob: Store is private, retrying with private access...');
          const result = await put(uniqueName, file.buffer, {
            access: 'private',
            contentType: file.mimetype,
          });
          url = result.url;
        } else {
          throw publicErr;
        }
      }
      
      console.log(`✅ File uploaded to Vercel Blob: ${url}`);
      return url;
    } catch (error) {
      console.error('❌ Error uploading to Vercel Blob:', error);
      // Jika di Vercel, jangan fallback ke lokal karena pasti gagal. Langsung lempar error.
      if (isVercel) {
        throw new Error(`Gagal mengupload ke Cloud Storage: ${error.message}`);
      }
      console.log('⚠️ Vercel Blob failed, falling back to local storage...');
    }
  }

  // Fallback: Upload ke server lokal (untuk development)
  try {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log(`✅ Created uploads directory: ${uploadDir}`);
    }

    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const filePath = path.join(uploadDir, uniqueName);

    fs.writeFileSync(filePath, file.buffer);
    
    const fileSizeKB = (file.buffer.length / 1024).toFixed(2);
    console.log(`
╔════════════════════════════════════════════════════════╗
║             LOCAL FILE UPLOAD SUCCESS                 ║
╠════════════════════════════════════════════════════════╣
║ Filename: ${uniqueName.padEnd(43)} ║
║ Size: ${fileSizeKB} KB ${' '.repeat(Math.max(0, 38 - fileSizeKB.length))} ║
║ Path: /uploads/${uniqueName} ${' '.repeat(Math.max(0, 25 - uniqueName.length))} ║
║ MIME: ${file.mimetype.padEnd(42)} ║
╚════════════════════════════════════════════════════════╝
    `);

    return `/uploads/${uniqueName}`;
  } catch (error) {
    console.error('❌ Error uploading to local storage:', error);
    throw new Error(`Gagal menyimpan file secara lokal: ${error.message}`);
  }
}

module.exports = { uploadFile };
