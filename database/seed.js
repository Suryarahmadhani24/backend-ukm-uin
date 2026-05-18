const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'ukm_db',
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
  });

  try {
    console.log('⏳ Menyiapkan user test...');
    const hashedPass = await bcrypt.hash('123', 10);

    // Cek apakah user@gmail.com sudah ada
    const [existing] = await connection.query('SELECT * FROM users WHERE email = ?', ['user@gmail.com']);
    
    if (existing.length > 0) {
      console.log('✅ User sudah ada, mengupdate password...');
      await connection.query('UPDATE users SET password = ? WHERE email = ?', [hashedPass, 'user@gmail.com']);
    } else {
      console.log('➕ User belum ada, menambah user baru...');
      await connection.query(
        'INSERT INTO users (id_user, nama, email, password, role) VALUES (?, ?, ?, ?, ?)',
        ['USR999', 'Mahasiswa Test', 'user@gmail.com', hashedPass, 'user']
      );
    }

    console.log('✅ SELESAI! Password untuk user@gmail.com adalah: 123');
  } catch (error) {
    console.error('❌ Gagal:', error.message);
  } finally {
    await connection.end();
  }
}

seedDatabase();
