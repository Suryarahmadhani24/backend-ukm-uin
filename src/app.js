const path = require('path');
require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url} - ${req.ip}`);
  next();
});
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));   // serve uploaded images

// ── Routes ─────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/ukm',        require('./routes/ukmRoutes'));
app.use('/api/barang',     require('./routes/barangRoutes'));
app.use('/api/peminjaman', require('./routes/peminjamanRoutes'));
app.use('/api/users',      require('./routes/userRoutes'));      // ← was missing

// ── Health check ───────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    endpoints: [
      'POST   /api/auth/login',
      'PUT    /api/auth/profile',
      'PUT    /api/auth/change-password',
      'POST   /api/auth/foto',
      'GET    /api/ukm',
      'GET    /api/ukm/:id',
      'PUT    /api/ukm/:id',
      'POST   /api/ukm/:id/foto',
      'GET    /api/barang',
      'GET    /api/barang/:id',
      'POST   /api/barang',
      'PUT    /api/barang/:id',
      'DELETE /api/barang/:id',
      'GET    /api/peminjaman',
      'GET    /api/peminjaman/:id',
      'POST   /api/peminjaman',
      'PUT    /api/peminjaman/:id/status',
      'PUT    /api/peminjaman/:id/kembali',
      'PUT    /api/peminjaman/:id/konfirmasi-kembali',
      'GET    /api/users',
      'GET    /api/users/:id',
      'POST   /api/users',
      'PUT    /api/users/:id',
      'DELETE /api/users/:id',
    ]
  })
);

// ── Global error handler ────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// ── 404 handler ────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({
    message: 'Endpoint tidak ditemukan',
    hint: `Cek GET /api/health untuk daftar semua endpoint`,
    requested: `${req.method} ${req.originalUrl}`,
  })
);

// ── Start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server berjalan di http://0.0.0.0:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
});