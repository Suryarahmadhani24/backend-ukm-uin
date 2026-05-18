const path   = require('path');
const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|pdf/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  
  if (extOk || mimeOk) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar (jpg/png) atau PDF yang diizinkan'));
  }
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 3 * 1024 * 1024 },  // 3 MB max
});
