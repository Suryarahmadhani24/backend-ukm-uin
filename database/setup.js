const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
    multipleStatements: true
  });

  try {
    console.log('🚀 Menghubungkan ke MySQL...');
    
    // 1. Buat Database
    try {
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'ukm_db'}\`;`);
      console.log(`✅ Database ${process.env.DB_NAME || 'ukm_db'} siap.`);
    } catch (dbCreateError) {
      console.log(`⚠️  Warning: Gagal membuat database (mungkin database sudah ada atau Anda tidak memiliki akses admin): ${dbCreateError.message}`);
    }

    // 2. Gunakan Database
    await connection.query(`USE \`${process.env.DB_NAME || 'ukm_db'}\`;`);

    // 3. Baca schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      console.log('⏳ Sedang membuat tabel-tabel...');
      await connection.query(sql);
      console.log('✅ Tabel-tabel berhasil dibuat/diperbarui.');
    } else {
      console.error('❌ File schema.sql tidak ditemukan!');
    }

    console.log('🎉 Setup Database Selesai! Silakan jalankan kembali backend Anda.');
  } catch (error) {
    console.error('❌ Gagal mengkonfigurasi database:', error.message);
    if (error.message.includes('Access denied')) {
      console.log('\n💡 TIPS: Coba cek DB_PASSWORD di file .env Anda. Jika pakai XAMPP, biasanya password dikosongkan.');
    }
  } finally {
    await connection.end();
  }
}

setupDatabase();
