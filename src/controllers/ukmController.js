const db = require('../config/db');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const { uploadFile } = require('../utils/uploadBlob');

// ── GET /api/ukm ─────────────────────────────────────────────
exports.getAll = async (_req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM ukm ORDER BY nama_ukm');
    console.log(`[DEBUG] Found ${rows.length} UKMs in database.`);
    
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/ukm/:id ─────────────────────────────────────────
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM ukm WHERE id_ukm = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'UKM tidak ditemukan' });
    const ukm = rows[0];
    res.json(ukm);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/ukm/:id ─────────────────────────────────────────
exports.update = async (req, res) => {
  const { nama_ukm, deskripsi, kontak } = req.body;
  try {
    await db.execute(
      'UPDATE ukm SET nama_ukm = ?, deskripsi = ?, kontak = ? WHERE id_ukm = ?',
      [nama_ukm, deskripsi, kontak || null, req.params.id]
    );
    const [rows] = await db.execute('SELECT * FROM ukm WHERE id_ukm = ?', [req.params.id]);
    const ukm = rows[0];
    res.json({ message: 'UKM diperbarui', ukm });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/ukm/:id/foto ───────────────────────────────────
exports.uploadFoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Tidak ada file yang diupload' });
    const url = await uploadFile(req.file);
    await db.execute('UPDATE ukm SET gambar = ? WHERE id_ukm = ?', [url, req.params.id]);
    res.json({ message: 'Foto diperbarui', gambar_url: url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
