require('dotenv').config();
const db = require('./src/config/db');

async function fix() {
  console.log('🔍 Checking database columns...');
  try {
    const [columns] = await db.execute('DESCRIBE peminjaman');
    const columnNames = columns.map(c => c.Field);

    const needed = [
      { name: 'peminjam_ukm', query: 'ALTER TABLE peminjaman ADD COLUMN peminjam_ukm VARCHAR(100) AFTER nama_peminjam' },
      { name: 'surat', query: 'ALTER TABLE peminjaman ADD COLUMN surat VARCHAR(255) AFTER catatan' },
      { name: 'foto_kembali', query: 'ALTER TABLE peminjaman ADD COLUMN foto_kembali VARCHAR(255) AFTER tgl_kembali_aktual' },
    ];

    for (const col of needed) {
      if (!columnNames.includes(col.name)) {
        console.log(`➕ Adding column ${col.name}...`);
        await db.execute(col.query);
        console.log(`✅ Column ${col.name} added.`);
      } else {
        console.log(`ℹ️ Column ${col.name} already exists.`);
      }
    }

    console.log('\n🚀 Database is now up to date and ready for uploads!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error fixing database:', err.message);
    console.log('\nPastikan MySQL Anda menyala dan database sudah dibuat.');
    process.exit(1);
  }
}

fix();
