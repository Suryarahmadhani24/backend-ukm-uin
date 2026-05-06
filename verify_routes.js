/**
 * verify_routes.js
 * Checks all route files load correctly without starting the HTTP server.
 * Run: node verify_routes.js
 */
const express = require('express');
const app = express();
app.use(express.json());

const routes = [
  ['./src/routes/authRoutes',       '/api/auth'],
  ['./src/routes/ukmRoutes',        '/api/ukm'],
  ['./src/routes/barangRoutes',     '/api/barang'],
  ['./src/routes/peminjamanRoutes', '/api/peminjaman'],
  ['./src/routes/userRoutes',       '/api/users'],
];

let allOk = true;
for (const [file, prefix] of routes) {
  try {
    const router = require(file);
    app.use(prefix, router);
    console.log(`✔  ${prefix}  ←  ${file}`);
  } catch (err) {
    console.error(`✘  ${prefix}  ←  ${file}\n   Error: ${err.message}`);
    allOk = false;
  }
}

console.log(allOk
  ? '\n✅ All routes verified successfully! Safe to start server.'
  : '\n❌ Some routes have errors. Fix them before starting.'
);
process.exit(allOk ? 0 : 1);
