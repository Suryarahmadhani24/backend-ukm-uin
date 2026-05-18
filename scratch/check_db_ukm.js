const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkUkm() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ukm_db'
  });

  try {
    const [rows] = await connection.query('SELECT id_ukm, nama_ukm FROM ukm');
    console.log('Current UKMs in DB:');
    console.table(rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await connection.end();
  }
}

checkUkm();
