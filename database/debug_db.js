const mysql = require('mysql2/promise');
require('dotenv').config();

async function debugDB() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'ukm_db',
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
  });

  try {
    console.log('🔍 Mengecek isi tabel users...');
    const [rows] = await connection.query('SELECT id_user, nama, email, role FROM users');
    
    if (rows.length === 0) {
      console.log('❌ Tabel users KOSONG!');
    } else {
      console.log('✅ Daftar User di Database:');
      console.table(rows);
    }

    const [ukm] = await connection.query('SELECT COUNT(*) as count FROM ukm');
    console.log(`✅ Jumlah UKM: ${ukm[0].count}`);

  } catch (error) {
    console.error('❌ Gagal mengakses database:', error.message);
  } finally {
    await connection.end();
  }
}

debugDB();
