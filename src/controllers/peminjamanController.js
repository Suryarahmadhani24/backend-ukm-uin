const db = require('../config/db');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const { uploadFile } = require('../utils/uploadBlob');

const makeId = () => 'PJM' + Date.now();

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

/** Build WHERE clause for optional filters: id_user, id_ukm, status, date range */
function buildFilter(query) {
  const conditions = [];
  const params = [];

  if (query.id_user) { conditions.push('p.id_user = ?'); params.push(query.id_user); }
  if (query.id_ukm) { conditions.push('p.id_ukm = ?'); params.push(query.id_ukm); }
  if (query.peminjam_ukm) { conditions.push('p.peminjam_ukm = ?'); params.push(query.peminjam_ukm); }
  if (query.status) { conditions.push('p.status = ?'); params.push(query.status); }
  if (query.dari) { conditions.push('DATE(p.created_at) >= ?'); params.push(query.dari); }
  if (query.sampai) { conditions.push('DATE(p.created_at) <= ?'); params.push(query.sampai); }

  return {
    where: conditions.length ? 'WHERE ' + conditions.join(' AND ') : '',
    params,
  };
}

const BASE_SELECT = `
  SELECT p.*,
         b.nama_barang, b.harga, b.gambar, b.denda_per_hari,
         u.nama_ukm, u.kontak as kontak_ukm,
         usr.nama        AS nama_peminjam_db,
         usr.foto_profil AS foto_peminjam
    FROM peminjaman p
    JOIN barang b   ON p.id_barang = b.id_barang
    JOIN ukm    u   ON p.id_ukm    = u.id_ukm
    JOIN users  usr ON p.id_user   = usr.id_user
`;

// ─────────────────────────────────────────────────────────────
// GET /api/peminjaman  (supports ?id_user, ?id_ukm, ?status, ?dari, ?sampai)
// ─────────────────────────────────────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { where, params } = buildFilter(req.query);
    const [rows] = await db.execute(
      `${BASE_SELECT} ${where} ORDER BY p.created_at DESC`,
      params
    );
    if (rows.length > 0) {
      console.log('🔍 DATA KIRIM KE HP [Row 0]:', {
        id: rows[0].id_peminjaman,
        barang: rows[0].nama_barang,
        denda: rows[0].denda_per_hari
      });
    }
    rows.forEach(r => {
      if (r.gambar && r.gambar.startsWith('/uploads')) r.gambar = `${BASE_URL}${r.gambar}`;
      if (r.foto_profil && r.foto_profil.startsWith('/uploads')) r.foto_profil = `${BASE_URL}${r.foto_profil}`;
      if (r.foto_peminjam && r.foto_peminjam.startsWith('/uploads')) r.foto_peminjam = `${BASE_URL}${r.foto_peminjam}`;
      if (r.surat && r.surat.startsWith('/uploads')) r.surat = `${BASE_URL}${r.surat}`;
      if (r.foto_kembali && r.foto_kembali.startsWith('/uploads')) r.foto_kembali = `${BASE_URL}${r.foto_kembali}`;
    });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/peminjaman/:id
// ─────────────────────────────────────────────────────────────
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `${BASE_SELECT} WHERE p.id_peminjaman = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    
    const p = rows[0];
    if (p.gambar && p.gambar.startsWith('/uploads')) p.gambar = `${BASE_URL}${p.gambar}`;
    if (p.foto_profil && p.foto_profil.startsWith('/uploads')) p.foto_profil = `${BASE_URL}${p.foto_profil}`;
    if (p.foto_peminjam && p.foto_peminjam.startsWith('/uploads')) p.foto_peminjam = `${BASE_URL}${p.foto_peminjam}`;
    if (p.surat && p.surat.startsWith('/uploads')) p.surat = `${BASE_URL}${p.surat}`;
    if (p.foto_kembali && p.foto_kembali.startsWith('/uploads')) p.foto_kembali = `${BASE_URL}${p.foto_kembali}`;
    
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/peminjaman  (student submits a request)
// ─────────────────────────────────────────────────────────────
exports.create = async (req, res) => {
  const {
    id_user, id_barang, id_ukm,
    nama_peminjam, peminjam_ukm, tujuan, kontak, catatan,
    tgl_pinjam, tgl_kembali, jumlah,
  } = req.body;

  if (!id_user || !id_barang || !id_ukm)
    return res.status(400).json({ message: 'id_user, id_barang, id_ukm wajib diisi' });

  try {
    // Guard: check barang availability
    const [barang] = await db.execute(
      'SELECT status, id_ukm FROM barang WHERE id_barang = ?', [id_barang]
    );
    if (barang.length === 0)
      return res.status(404).json({ message: 'Barang tidak ditemukan' });
    if (barang[0].status !== 'tersedia')
      return res.status(409).json({ message: 'Barang sedang tidak tersedia' });

    const owner_ukm = barang[0].id_ukm;

    const surat = req.file ? await uploadFile(req.file) : null;

    const id_peminjaman = makeId();
    await db.execute(
      `INSERT INTO peminjaman
         (id_peminjaman, id_user, id_barang, id_ukm,
          nama_peminjam, peminjam_ukm, tujuan, kontak, catatan,
          tgl_pinjam, tgl_kembali, surat, jumlah, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu')`,
      [
        id_peminjaman, id_user, id_barang, owner_ukm,
        nama_peminjam || '', peminjam_ukm || '', tujuan || '', kontak || '', catatan || '',
        tgl_pinjam || null, tgl_kembali || null, surat, jumlah || 1,
      ]
    );

    const [rows] = await db.execute(
      `${BASE_SELECT} WHERE p.id_peminjaman = ?`, [id_peminjaman]
    );
    const p = rows[0];
    if (p.gambar && p.gambar.startsWith('/uploads')) p.gambar = `${BASE_URL}${p.gambar}`;
    if (p.foto_profil && p.foto_profil.startsWith('/uploads')) p.foto_profil = `${BASE_URL}${p.foto_profil}`;
    if (p.foto_peminjam && p.foto_peminjam.startsWith('/uploads')) p.foto_peminjam = `${BASE_URL}${p.foto_peminjam}`;
    if (p.surat && p.surat.startsWith('/uploads')) p.surat = `${BASE_URL}${p.surat}`;
    
    res.status(201).json({ message: 'Peminjaman diajukan', peminjaman: p });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /api/peminjaman/:id/status  (admin: approve / reject / set dipinjam)
// ─────────────────────────────────────────────────────────────
exports.updateStatus = async (req, res) => {
  const { status, catatan_ukm } = req.body;
  const allowed = ['disetujui', 'ditolak', 'dipinjam'];
  if (!allowed.includes(status))
    return res.status(400).json({ message: `Status tidak valid. Gunakan: ${allowed.join(', ')}` });

  try {
    // Fetch current state to avoid double stock reduction
    const [existing] = await db.execute(
      `SELECT p.id_barang, p.jumlah, p.status as old_status, b.stok 
       FROM peminjaman p 
       JOIN barang b ON p.id_barang = b.id_barang 
       WHERE p.id_peminjaman = ?`, [req.params.id]
    );
    
    if (existing.length === 0)
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });

    const oldStatus = existing[0].old_status;

    await db.execute(
      'UPDATE peminjaman SET status = ?, catatan_ukm = ? WHERE id_peminjaman = ?',
      [status, catatan_ukm || null, req.params.id]
    );

    // Only reduce stock if transitioning from a non-active state to an active state
    const isNowActive = (status === 'disetujui' || status === 'dipinjam');
    const wasActive = (oldStatus === 'disetujui' || oldStatus === 'dipinjam');

    if (isNowActive && !wasActive) {
      const pJumlah = existing[0].jumlah;
      const bStok = existing[0].stok;
      const newStok = Math.max(0, bStok - pJumlah);
      const newStatus = newStok > 0 ? 'tersedia' : 'dipinjam';

      await db.execute(
        'UPDATE barang SET stok = ?, status = ? WHERE id_barang = ?',
        [newStok, newStatus, existing[0].id_barang]
      );
      console.log(`STOK BERKURANG: Barang ${existing[0].id_barang}, Stok Baru: ${newStok}, Status Baru: ${newStatus}`);
    } 
    // If status changed back to rejected/waiting from an active state, return the stock
    else if (!isNowActive && wasActive) {
      await db.execute(
        "UPDATE barang SET stok = stok + ?, status = 'tersedia' WHERE id_barang = ?",
        [existing[0].jumlah, existing[0].id_barang]
      );
      console.log(`STOK DIKEMBALIKAN (Batal): Barang ${existing[0].id_barang}`);
    }

    const [rows] = await db.execute(
      `${BASE_SELECT} WHERE p.id_peminjaman = ?`, [req.params.id]
    );
    const p = rows[0];
    if (p.gambar && p.gambar.startsWith('/uploads')) p.gambar = `${BASE_URL}${p.gambar}`;
    if (p.foto_profil && p.foto_profil.startsWith('/uploads')) p.foto_profil = `${BASE_URL}${p.foto_profil}`;
    if (p.foto_peminjam && p.foto_peminjam.startsWith('/uploads')) p.foto_peminjam = `${BASE_URL}${p.foto_peminjam}`;
    if (p.surat && p.surat.startsWith('/uploads')) p.surat = `${BASE_URL}${p.surat}`;
    if (p.foto_kembali && p.foto_kembali.startsWith('/uploads')) p.foto_kembali = `${BASE_URL}${p.foto_kembali}`;
    
    res.json({ message: 'Status diperbarui', peminjaman: p });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /api/peminjaman/:id/kembali  (student: submit return request)
// ─────────────────────────────────────────────────────────────
exports.submitReturn = async (req, res) => {
  const { catatan_kembali } = req.body;
  const foto_kembali = req.file ? await uploadFile(req.file) : null;

  try {
    // 1. Ambil data peminjaman beserta denda_per_hari dari tabel barang
    const [existing] = await db.execute(
      `SELECT p.status, p.tgl_kembali, b.denda_per_hari 
       FROM peminjaman p
       JOIN barang b ON p.id_barang = b.id_barang
       WHERE p.id_peminjaman = ?`, [req.params.id]
    );

    if (existing.length === 0)
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });
    
    if (!['disetujui', 'dipinjam'].includes(existing[0].status))
      return res.status(400).json({ message: 'Hanya peminjaman aktif yang bisa dikembalikan' });

    // 2. Hitung Denda
    const targetDate = new Date(existing[0].tgl_kembali);
    const actualDate = new Date(); // Hari ini
    
    // Normalisasi waktu ke jam 00:00:00 untuk perbandingan hari yang adil
    targetDate.setHours(0, 0, 0, 0);
    actualDate.setHours(0, 0, 0, 0);

    let totalDenda = 0;
    if (actualDate > targetDate) {
      const diffTime = actualDate - targetDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      totalDenda = diffDays * (existing[0].denda_per_hari || 0);
    }

    // 3. Update data peminjaman
    await db.execute(
      `UPDATE peminjaman
          SET status = 'menunggu_pengembalian',
              tgl_kembali_aktual = CURDATE(),
              catatan_kembali = ?,
              foto_kembali = ?,
              total_denda = ?
        WHERE id_peminjaman = ?`,
      [catatan_kembali || null, foto_kembali || null, totalDenda, req.params.id]
    );

    res.json({ 
      message: 'Permintaan pengembalian berhasil dikirim',
      denda: totalDenda,
      terlambat: totalDenda > 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /api/peminjaman/:id/konfirmasi-kembali  (admin confirms return)
// Body: { kondisi: 'selesai' | 'terlambat' | 'rusak', catatan_kembali? }
// ─────────────────────────────────────────────────────────────
exports.confirmReturn = async (req, res) => {
  const { kondisi, catatan_kembali } = req.body;
  const allowedKondisi = ['selesai', 'terlambat', 'rusak'];
  if (!kondisi || !allowedKondisi.includes(kondisi))
    return res.status(400).json({ message: `kondisi harus salah satu: ${allowedKondisi.join(', ')}` });

  try {
    const [existing] = await db.execute(
      `SELECT p.id_barang, p.jumlah, p.tgl_kembali, p.tgl_kembali_aktual, b.denda_per_hari 
       FROM peminjaman p
       JOIN barang b ON p.id_barang = b.id_barang
       WHERE p.id_peminjaman = ?`, [req.params.id]
    );
    if (existing.length === 0)
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan' });

    let totalDenda = 0;
    if (kondisi === 'terlambat') {
      const targetDate = new Date(existing[0].tgl_kembali);
      // Gunakan tgl_kembali_aktual jika ada (data dari submitReturn), jika tidak baru gunakan hari ini
      const actualDate = existing[0].tgl_kembali_aktual ? new Date(existing[0].tgl_kembali_aktual) : new Date();
      
      targetDate.setHours(0, 0, 0, 0);
      actualDate.setHours(0, 0, 0, 0);

      if (actualDate > targetDate) {
        const diffTime = actualDate - targetDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        totalDenda = diffDays * (existing[0].denda_per_hari || 0);
      }
    }

    // Update peminjaman
    await db.execute(
      `UPDATE peminjaman
          SET status = ?,
              catatan_ukm = COALESCE(?, catatan_ukm),
              total_denda = GREATEST(COALESCE(total_denda, 0), ?)
        WHERE id_peminjaman = ?`,
      [kondisi, catatan_kembali || null, totalDenda, req.params.id]
    );

    // Fetch borrowed amount to return it to stock
    const pJumlah = existing[0].jumlah || 1;
    await db.execute(
      "UPDATE barang SET stok = stok + ?, status = 'tersedia' WHERE id_barang = ?",
      [pJumlah, existing[0].id_barang]
    );
    console.log(`STOK BERTAMBAH (Kembali): Barang ${existing[0].id_barang}, Tambah: ${pJumlah}`);

    res.json({ 
      message: `Pengembalian dikonfirmasi sebagai: ${kondisi}`,
      denda: totalDenda
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};