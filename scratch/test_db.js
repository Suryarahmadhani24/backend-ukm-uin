const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_ukm'
});

connection.connect((err) => {
  if (err) {
    console.error('ERROR_CODE:', err.code);
    console.error('ERROR_MESSAGE:', err.message);
    process.exit(1);
  }
  console.log('Connected!');
  process.exit(0);
});
