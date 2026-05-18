const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function updatePasswords() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root', // Sesuaikan dengan password MySQL Anda
    database: 'ukm_db',
    port: 3306
  });

  const saltRounds = 10;
  const newPassword = '123456';
  const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

  console.log('Updating passwords to "123456"...');
  
  const [result] = await connection.execute(
    'UPDATE users SET password = ? WHERE role = "admin" OR email = "user@gmail.com"',
    [hashedPassword]
  );

  console.log(`✅ Success! ${result.affectedRows} users updated.`);
  process.exit(0);
}

updatePasswords().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
