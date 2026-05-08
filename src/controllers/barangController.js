const db = require('../config/db');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

// ── GET /api/barang  (all, or ?id_ukm=) ─────────────────────
exports.getAll = async (req, res) => {
  try {
    if (req.query.id_ukm) {
      const [rows] = await db.execute(
        'SELECT * FROM barang WHERE id_ukm = ? ORDER BY nama_barang',
        [req.query.id_ukm]
      );
      return res.json(rows);
    }
    const [rows] = await db.execute('SELECT * FROM barang ORDER BY id_ukm, nama_barang');
    // tambahkan host full URL untuk gambar
    rows.forEach(r => { if (r.gambar) r.gambar = `${BASE_URL}${r.gambar}`; });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/barang/:id ──────────────────────────────────────
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM barang WHERE id_barang = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Barang tidak ditemukan' });
    const barang = rows[0];
    if (barang.gambar) barang.gambar = `${BASE_URL}${barang.gambar}`;
    res.json(barang);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/barang ─────────────────────────────────────────
exports.create = async (req, res) => {
  const { nama_barang, id_ukm, harga } = req.body;
  if (!nama_barang || !id_ukm)
    return res.status(400).json({ message: 'nama_barang dan id_ukm wajib diisi' });

  try {
    // Auto-generate id_barang: B + timestamp suffix
    const id_barang = 'B' + Date.now().toString().slice(-6);
    const gambar = req.file ? `/uploads/${req.file.filename}` : null;

    await db.execute(
      'INSERT INTO barang (id_barang, nama_barang, id_ukm, harga, gambar) VALUES (?, ?, ?, ?, ?)',
      [id_barang, nama_barang, id_ukm, parseInt(harga) || 0, gambar]
    );
    const [rows] = await db.execute('SELECT * FROM barang WHERE id_barang = ?', [id_barang]);
    const barang = rows[0];
    if (barang.gambar) barang.gambar = `${BASE_URL}${barang.gambar}`;
    res.status(201).json({ message: 'Barang ditambahkan', barang });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/barang/:id ──────────────────────────────────────
exports.update = async (req, res) => {
  const { nama_barang, harga } = req.body;
  try {
    const gambar = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (gambar) {
      await db.execute(
        'UPDATE barang SET nama_barang = ?, harga = ?, gambar = ? WHERE id_barang = ?',
        [nama_barang, parseInt(harga) || 0, gambar, req.params.id]
      );
    } else {
      await db.execute(
        'UPDATE barang SET nama_barang = ?, harga = ? WHERE id_barang = ?',
        [nama_barang, parseInt(harga) || 0, req.params.id]
      );
    }

    const [rows] = await db.execute('SELECT * FROM barang WHERE id_barang = ?', [req.params.id]);
    const barang = rows[0];
    if (barang.gambar) barang.gambar = `${BASE_URL}${barang.gambar}`;
    res.json({ message: 'Barang diperbarui', barang });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DELETE /api/barang/:id ───────────────────────────────────
exports.remove = async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM barang WHERE id_barang = ?', [req.params.id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Barang tidak ditemukan' });
    res.json({ message: 'Barang dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
