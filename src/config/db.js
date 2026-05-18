const mysql = require('mysql2');

const isAiven = (process.env.DB_HOST || '').includes('aivencloud.com');

const pool = mysql.createPool({
  host:               process.env.DB_HOST || 'mysql-af9af66-suryarahmadhanibb-026c.k.aivencloud.com',
  user:               process.env.DB_USER || 'avnadmin',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME || 'defaultdb',
  port:               parseInt(process.env.DB_PORT) || 23762,
  ssl:                process.env.DB_SSL === 'true' || isAiven ? { rejectUnauthorized: false } : null,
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