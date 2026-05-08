require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function importDatabase() {
  console.log('🚀 Memulai proses import ke Aiven...');

  const connection = await mysql.createConnection({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port:     process.env.DB_PORT,
    ssl:      { rejectUnauthorized: false },
    multipleStatements: true
  });

  try {
    const sqlPath = path.join(__dirname, 'schema.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('🧹 Membersihkan file SQL...');
    // Tambahkan reset database agar tidak Duplicate Entry
    const resetSql = `
      SET FOREIGN_KEY_CHECKS = 0;
      DROP TABLE IF EXISTS peminjaman;
      DROP TABLE IF EXISTS barang;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS ukm;
      SET FOREIGN_KEY_CHECKS = 1;
    `;

    // Hapus CREATE DATABASE dan USE karena di Aiven kita pakai 'defaultdb'
    sql = sql.replace(/CREATE DATABASE IF NOT EXISTS ukm_db/gi, '-- CREATE DATABASE REMOVED');
    sql = sql.replace(/CHARACTER SET utf8mb4/gi, '');
    sql = sql.replace(/COLLATE utf8mb4_unicode_ci;/gi, '');
    sql = sql.replace(/USE ukm_db;/gi, '-- USE REMOVED');

    console.log('📤 Mengunggah data ke Aiven...');
    const skipReset = process.env.SKIP_RESET === 'true';
    const finalSql = `
      SET FOREIGN_KEY_CHECKS = 0;
      ${skipReset ? '' : resetSql}
      ${sql}
      SET FOREIGN_KEY_CHECKS = 1;
    `;
    await connection.query(finalSql);

    console.log('✅ BERHASIL! Database Anda sekarang sudah online di Aiven.');
  } catch (error) {
    console.error('❌ GAGAL:', error.message);
  } finally {
    await connection.end();
  }
}

importDatabase();
