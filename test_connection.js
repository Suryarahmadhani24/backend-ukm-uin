require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('🔄 Menghubungkan ke database Aiven...');
  console.log(`📍 Host: ${process.env.DB_HOST}`);
  console.log(`📍 Port: ${process.env.DB_PORT}`);
  console.log(`📍 User: ${process.env.DB_USER}`);
  console.log(`📍 Database: ${process.env.DB_NAME}`);
  console.log(`🔒 SSL: ${process.env.DB_SSL === 'true' ? 'Enabled' : 'Disabled'}\n`);

  if (process.env.DB_PASSWORD === '<redacted>') {
    console.error('❌ ERROR: Password masih terdeteksi sebagai "<redacted>".');
    console.error('💡 Silakan ubah DB_PASSWORD di file .env Anda dengan password Aiven yang asli terlebih dahulu.');
    process.exit(1);
  }

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
    });

    console.log('✅ KONEKSI BERHASIL!');
    console.log('🚀 Anda siap menggunakan database cloud Aiven!');
    await connection.end();
  } catch (error) {
    console.error('❌ KONEKSI GAGAL!');
    console.error(`Pesan Error: ${error.message}`);
    console.error('\n💡 Solusi:');
    if (error.message.includes('ENOTFOUND')) {
      console.error('- Pastikan host yang Anda masukkan di .env sudah benar.');
      console.error('- Periksa koneksi internet Anda.');
    } else if (error.message.includes('Access denied')) {
      console.error('- Periksa kembali DB_USER dan DB_PASSWORD di .env Anda.');
    } else if (error.message.includes('ETIMEDOUT')) {
      console.error('- Pastikan firewall Anda tidak memblokir port database.');
    }
  }
}

testConnection();
