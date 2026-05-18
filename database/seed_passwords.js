/**
 * seed_passwords.js
 * Run ONCE after importing schema.sql to hash all plaintext passwords.
 * Usage: node database/seed_passwords.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql  = require('mysql2/promise');

// Same default passwords as dummy_user.dart
const USERS = [
  { email: 'dktv@gmail.com',           password: '123' },
  { email: 'hipmi@gmail.com',          password: '123' },
  { email: 'kopma@gmail.com',          password: '123' },
  { email: 'ksrpmi@gmail.com',         password: '123' },
  { email: 'mapala@gmail.com',         password: '123' },
  { email: 'menwa@gmail.com',          password: '123' },
  { email: 'olahraga@gmail.com',       password: '123' },
  { email: 'ppd@gmail.com',            password: '123' },
  { email: 'pramuka@gmail.com',        password: '123' },
  { email: 'suarakampus@gmail.com',    password: '123' },
  { email: 'tapaksuci@gmail.com',      password: '123456' },
  { email: 'cinematography@gmail.com', password: '123' },
  { email: 'panjattebing@gmail.com',   password: '123' },
  { email: 'musikkampus@gmail.com',    password: '123' },
  { email: 'user@gmail.com',           password: '123' },
];

async function main() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'ukm_db',
    port:     process.env.DB_PORT     || 3306,
    ssl:      process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : null,
  });

  console.log('🔐 Hashing passwords and updating users...\n');

  for (const u of USERS) {
    const hash = await bcrypt.hash(u.password, 10);
    const [result] = await conn.execute(
      'UPDATE users SET password = ? WHERE email = ?',
      [hash, u.email]
    );
    if (result.affectedRows > 0) {
      console.log(`  ✅ ${u.email} → hash updated`);
    } else {
      console.log(`  ⚠️  ${u.email} → not found (skip)`);
    }
  }

  console.log('\n✅ Done! All passwords hashed.');
  await conn.end();
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
