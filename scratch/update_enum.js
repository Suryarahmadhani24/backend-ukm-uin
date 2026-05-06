const mysql = require('mysql2');
require('dotenv').config();

const conn = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

const sql = `ALTER TABLE peminjaman MODIFY COLUMN status ENUM(
  'menunggu',
  'disetujui',
  'ditolak',
  'dipinjam',
  'menunggu_pengembalian',
  'selesai',
  'terlambat',
  'rusak'
) NOT NULL DEFAULT 'menunggu'`;

conn.query(sql, (err, results) => {
  if (err) {
    console.error('❌ Error updating ENUM:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Successfully updated status ENUM');
    process.exit(0);
  }
});
