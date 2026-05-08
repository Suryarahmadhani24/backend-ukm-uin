const bcrypt = require('bcryptjs');
const db     = require('../config/db');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

// helper: generate user id
const makeId = () => 'USR' + Date.now().toString().slice(-6);

// ── GET /api/users  (?id_ukm= for filtering by UKM)
exports.getUsers = async (req, res) => {
  try {
    const { id_ukm } = req.query;
    let sql = `
      SELECT u.id_user, u.nama, u.email, u.role,
             u.id_ukm, u.foto_profil, u.created_at,
             ukm.nama_ukm
        FROM users u
        LEFT JOIN ukm ON u.id_ukm = ukm.id_ukm
    `;
    const params = [];
    if (id_ukm) {
      sql += ' WHERE u.id_ukm = ? OR u.role = \'user\'';
      params.push(id_ukm);
    }
    sql += ' ORDER BY u.role ASC, u.nama ASC';
    const [rows] = await db.execute(sql, params);
    rows.forEach(u => { if (u.foto_profil && u.foto_profil.startsWith('/uploads')) u.foto_profil = `${BASE_URL}${u.foto_profil}`; });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/users/students  (only role=user, for admin to see borrowers)
exports.getStudents = async (_req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id_user, nama, email, role, id_ukm, foto_profil, created_at
         FROM users
        WHERE role = 'user'
        ORDER BY nama ASC`
    );
    rows.forEach(u => { if (u.foto_profil && u.foto_profil.startsWith('/uploads')) u.foto_profil = `${BASE_URL}${u.foto_profil}`; });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id_user, u.nama, u.email, u.role,
              u.id_ukm, u.foto_profil, u.created_at, ukm.nama_ukm
         FROM users u
         LEFT JOIN ukm ON u.id_ukm = ukm.id_ukm
        WHERE u.id_user = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'User tidak ditemukan' });
    const user = rows[0];
    if (user.foto_profil && user.foto_profil.startsWith('/uploads')) user.foto_profil = `${BASE_URL}${user.foto_profil}`;
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/users  (admin creates a new student/user account)
exports.createUser = async (req, res) => {
  const { nama, email, password, role, id_ukm } = req.body;

  if (!nama || !email || !password)
    return res.status(400).json({ message: 'nama, email, dan password wajib diisi' });

  if (password.length < 6)
    return res.status(400).json({ message: 'Password minimal 6 karakter' });

  try {
    // Check email uniqueness
    const [exists] = await db.execute(
      'SELECT id_user FROM users WHERE email = ?', [email]
    );
    if (exists.length > 0)
      return res.status(409).json({ message: 'Email sudah terdaftar' });

    const id_user  = makeId();
    const hash     = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'user';

    await db.execute(
      `INSERT INTO users (id_user, nama, email, password, role, id_ukm)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_user, nama, email, hash, userRole, id_ukm || null]
    );

    res.status(201).json({
      message: 'User berhasil ditambahkan',
      user: { id_user, nama, email, role: userRole, id_ukm: id_ukm || null },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/users/:id
exports.updateUser = async (req, res) => {
  const { nama, email, password, role, id_ukm } = req.body;
  try {
    // Check user exists
    const [rows] = await db.execute(
      'SELECT id_user FROM users WHERE id_user = ?', [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'User tidak ditemukan' });

    // If password provided, hash it
    if (password) {
      if (password.length < 6)
        return res.status(400).json({ message: 'Password minimal 6 karakter' });
      const hash = await bcrypt.hash(password, 10);
      await db.execute(
        `UPDATE users SET nama = ?, email = ?, password = ?, role = ?, id_ukm = ?
          WHERE id_user = ?`,
        [nama, email, hash, role || 'user', id_ukm || null, req.params.id]
      );
    } else {
      await db.execute(
        `UPDATE users SET nama = ?, email = ?, role = ?, id_ukm = ?
          WHERE id_user = ?`,
        [nama, email, role || 'user', id_ukm || null, req.params.id]
      );
    }

    res.json({ message: 'User berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM users WHERE id_user = ?', [req.params.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json({ message: 'User berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/users/:id/reset-password  (admin resets a user's password)
exports.resetPassword = async (req, res) => {
  const { new_password } = req.body;
  if (!new_password || new_password.length < 6)
    return res.status(400).json({ message: 'Password baru minimal 6 karakter' });

  try {
    const hash = await bcrypt.hash(new_password, 10);
    const [result] = await db.execute(
      'UPDATE users SET password = ? WHERE id_user = ?',
      [hash, req.params.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json({ message: 'Password berhasil direset' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};