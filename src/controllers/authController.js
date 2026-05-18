const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../config/db');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const { uploadFile } = require('../utils/uploadBlob');

const JWT_SECRET  = process.env.JWT_SECRET  || 'ukm_uin_ib_secret_2025';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

// ── POST /api/auth/login ────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email dan password wajib diisi' });

  try {
    const [rows] = await db.execute(
      `SELECT u.id_user, u.nama, u.email, u.password, u.role,
              u.id_ukm, u.foto_profil, ukm.nama_ukm
         FROM users u
         LEFT JOIN ukm ON u.id_ukm = ukm.id_ukm
        WHERE u.email = ?`,
      [email]
    );

    if (rows.length === 0)
      return res.status(401).json({ message: 'Email tidak ditemukan' });

    const user  = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: 'Password salah' });

    const token = jwt.sign(
      { id_user: user.id_user, role: user.role, id_ukm: user.id_ukm },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    const { password: _pw, ...safe } = user;
    if (safe.foto_profil && safe.foto_profil.startsWith('/uploads')) safe.foto_profil = `${BASE_URL}${safe.foto_profil}`;
    res.json({
      message: 'Login berhasil',
      token,
      user: { ...safe, id: safe.id_user },   // include `id` for Flutter compatibility
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── PUT /api/auth/profile ───────────────────────────────────────
exports.updateProfile = async (req, res) => {
  const { id_user, nama } = req.body;
  if (!id_user) return res.status(400).json({ message: 'id_user wajib diisi' });

  try {
    await db.execute('UPDATE users SET nama = ? WHERE id_user = ?', [nama, id_user]);
    const [rows] = await db.execute(
      `SELECT id_user AS id, nama, email, role, id_ukm, foto_profil,
              (SELECT nama_ukm FROM ukm WHERE ukm.id_ukm = users.id_ukm) AS nama_ukm
         FROM users WHERE id_user = ?`,
      [id_user]
    );
    const user = rows[0];
    if (user.foto_profil && user.foto_profil.startsWith('/uploads')) user.foto_profil = `${BASE_URL}${user.foto_profil}`;
    res.json({ message: 'Profil diperbarui', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/auth/change-password ──────────────────────────────
exports.changePassword = async (req, res) => {
  const { id_user, old_password, new_password } = req.body;
  if (!id_user || !old_password || !new_password)
    return res.status(400).json({ message: 'Semua field wajib diisi' });

  try {
    const [rows] = await db.execute(
      'SELECT password FROM users WHERE id_user = ?', [id_user]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'User tidak ditemukan' });

    const match = await bcrypt.compare(old_password, rows[0].password);
    if (!match)
      return res.status(401).json({ message: 'Password lama salah' });

    if (new_password.length < 6)
      return res.status(400).json({ message: 'Password baru minimal 6 karakter' });

    const hash = await bcrypt.hash(new_password, 10);
    await db.execute('UPDATE users SET password = ? WHERE id_user = ?', [hash, id_user]);
    res.json({ message: 'Password berhasil diubah' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/auth/foto  (profile photo upload) ───────────────
exports.uploadFoto = async (req, res) => {
  const id_user = req.body.id_user || req.user?.id_user;
  if (!req.file) return res.status(400).json({ message: 'File gambar tidak ada' });
  if (!id_user) return res.status(400).json({ message: 'id_user tidak ditemukan' });

  try {
    const url = await uploadFile(req.file);
    await db.execute('UPDATE users SET foto_profil = ? WHERE id_user = ?', [url, id_user]);
    res.json({ message: 'Foto diperbarui', foto_url: url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
