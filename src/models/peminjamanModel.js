const db = require('../config/db');

const Peminjaman = {
  getAll: (callback) => {
    const sql = `
      SELECT 
        p.id_peminjaman,
        p.tgl_peminjaman,
        p.status,
        p.id_user,
        b.nama_barang,
        b.harga,
        b.id_ukm
      FROM peminjaman p
      JOIN barang b ON p.id_barang = b.id_barang
      ORDER BY p.tgl_peminjaman DESC
    `;

    db.query(sql, callback);
  },
};

module.exports = Peminjaman;