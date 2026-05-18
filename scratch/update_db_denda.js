const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateDb() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ukm_db'
  });

  try {
    console.log('⏳ Mengupdate struktur database untuk sistem denda...');
    
    await connection.query('ALTER TABLE barang ADD COLUMN denda_per_hari INT NOT NULL DEFAULT 0 AFTER status');
    console.log('✅ Kolom denda_per_hari ditambahkan ke tabel barang.');

    await connection.query('ALTER TABLE peminjaman ADD COLUMN total_denda INT NOT NULL DEFAULT 0 AFTER catatan_ukm');
    console.log('✅ Kolom total_denda ditambahkan ke tabel peminjaman.');

    console.log('🎉 Database berhasil diperbarui.');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

updateDb();
