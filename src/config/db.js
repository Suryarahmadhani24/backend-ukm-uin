const mysql = require('mysql2');

const pool = mysql.createPool({
  host:               process.env.DB_HOST || 'localhost',
  user:               process.env.DB_USER || 'root',
  password:           process.env.DB_PASSWORD || 'root',
  database:           process.env.DB_NAME || 'ukm_db',
  port:               process.env.DB_PORT || 3306,
  ssl:                process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
  waitForConnections:  true,
  connectionLimit:     10,
  queueLimit:          0,
});

// Test connection on startup
pool.getConnection((err, conn) => {
  if (err) {
    console.error('❌ MySQL connection error:', err.message);
  } else {
    console.log(`✅ MySQL connected to ${process.env.DB_NAME || 'ukm_db'}`);
    conn.release();
  }
});

module.exports = pool.promise();