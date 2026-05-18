const mysql = require('mysql2/promise');
require('dotenv').config();

async function deleteUkm() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ukm_db'
  });

  try {
    console.log('⏳ Menghapus UKM Tarung Derajat dan Tapak Suci...');
    
    // Hapus User Admin terkait dulu agar lebih bersih (opsional tapi bagus)
    await connection.query('DELETE FROM users WHERE id_ukm IN (?, ?)', ['UKM003', 'UKM018']);
    console.log('✅ User admin terkait dihapus.');

    // Hapus UKM (Barang & Peminjaman akan terhapus otomatis karena ON DELETE CASCADE)
    const [result] = await connection.query('DELETE FROM ukm WHERE id_ukm IN (?, ?)', ['UKM003', 'UKM018']);
    
    console.log(`✅ Berhasil menghapus ${result.affectedRows} UKM.`);
    console.log('🎉 Selesai.');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

deleteUkm();
