-- ============================================================
-- DB UKM UIN Imam Bonjol Padang
-- Schema + Seed Data
-- ============================================================

-- CREATE DATABASE IF NOT EXISTS ukm_db
--   CHARACTER SET utf8mb4
--   COLLATE utf8mb4_unicode_ci;
-- 
-- USE ukm_db;

-- ============================================================
-- TABLE: ukm
-- ============================================================
CREATE TABLE IF NOT EXISTS ukm (
  id_ukm      VARCHAR(10)  NOT NULL PRIMARY KEY,
  nama_ukm    VARCHAR(100) NOT NULL,
  deskripsi   TEXT,
  gambar      VARCHAR(255),
  kontak      VARCHAR(30),
  status      ENUM('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id_user     VARCHAR(20)  NOT NULL PRIMARY KEY,
  nama        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,   -- bcrypt hash
  role        ENUM('admin','user') NOT NULL DEFAULT 'user',
  id_ukm      VARCHAR(10),             -- NULL for regular users
  foto_profil VARCHAR(255),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_ukm) REFERENCES ukm(id_ukm) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: barang (items)
-- ============================================================
CREATE TABLE IF NOT EXISTS barang (
  id_barang   VARCHAR(10)  NOT NULL PRIMARY KEY,
  nama_barang VARCHAR(150) NOT NULL,
  id_ukm      VARCHAR(10)  NOT NULL,
  harga       INT          NOT NULL DEFAULT 0,
  gambar      VARCHAR(255),
  status      ENUM('tersedia','dipinjam','tidak_tersedia') NOT NULL DEFAULT 'tersedia',
  denda_per_hari INT          NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_ukm) REFERENCES ukm(id_ukm) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- TABLE: peminjaman (borrowing requests)
-- ============================================================
CREATE TABLE IF NOT EXISTS peminjaman (
  id_peminjaman     VARCHAR(30)  NOT NULL PRIMARY KEY,
  id_user           VARCHAR(20)  NOT NULL,
  id_barang         VARCHAR(10)  NOT NULL,
  id_ukm            VARCHAR(10)  NOT NULL,
  nama_peminjam     VARCHAR(100) NOT NULL,
  tujuan            TEXT,
  kontak            VARCHAR(30),
  catatan           TEXT,
  tgl_pinjam        DATE,
  tgl_kembali       DATE,
  tgl_kembali_aktual DATE,
  peminjam_ukm      VARCHAR(100),
  surat             VARCHAR(255),
  catatan_kembali   TEXT,
  foto_kembali      VARCHAR(255),
  status            ENUM(
                      'menunggu',
                      'disetujui',
                      'ditolak',
                      'dipinjam',
                      'menunggu_pengembalian',
                      'selesai',
                      'terlambat',
                      'rusak'
                    ) NOT NULL DEFAULT 'menunggu',
  catatan_ukm       TEXT,
  total_denda       INT          NOT NULL DEFAULT 0,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user)   REFERENCES users(id_user)   ON DELETE CASCADE,
  FOREIGN KEY (id_barang) REFERENCES barang(id_barang) ON DELETE CASCADE,
  FOREIGN KEY (id_ukm)    REFERENCES ukm(id_ukm)       ON DELETE CASCADE
) ENGINE=InnoDB;


-- ============================================================
-- SEED: UKM
-- ============================================================
INSERT INTO ukm (id_ukm, nama_ukm, deskripsi, gambar, status) VALUES
('UKM004', 'UKM DKTV',           'Unit Kegiatan Mahasiswa Dakwah dan TV',    NULL, 'Aktif'),
('UKM005', 'UKM HIPMI',          'Himpunan Pengusaha Muda Indonesia',        NULL, 'Aktif'),
('UKM008', 'UKM Kopma',          'Koperasi Mahasiswa',                       NULL, 'Aktif'),
('UKM010', 'UKM KSR PMI',        'Korps Sukarela PMI',                       NULL, 'Aktif'),
('UKM011', 'UKM Mapala',         'Mahasiswa Pecinta Alam',                   NULL, 'Aktif'),
('UKM012', 'UKM Menwa',          'Resimen Mahasiswa',                        NULL, 'Aktif'),
('UKM013', 'UKM Olahraga',       'Unit Kegiatan Mahasiswa Olahraga',         NULL, 'Aktif'),
('UKM014', 'UKM PPD',            'Pengembangan Pribadi dan Dakwah',          NULL, 'Aktif'),
('UKM015', 'UKM Pramuka',        'Gerakan Pramuka UIN IB',                   NULL, 'Aktif'),
('UKM016', 'UKM Suara Kampus',   'Pers Mahasiswa Suara Kampus',              NULL, 'Aktif'),
('UKM021', 'UKM Cinematography', 'Unit Sinematografi Kampus',                NULL, 'Aktif'),
('UKM022', 'UKM Panjat Tebing',  'Unit Panjat Tebing',                       NULL, 'Aktif'),
('UKM023', 'UKM Musik Kampus',   'Unit Kegiatan Musik Kampus',               NULL, 'Aktif');


-- ============================================================
-- SEED: Users  (passwords are bcrypt of the plain-text below)
-- Plain-text → bcrypt (cost 10):
--   "123"    → $2b$10$XqzJ0V6a5P5y6wV3V3e6gOe2XG8k8K9w3z5v5x5v5x5v5x5v5EXAMPLE
-- NOTE: Run `node database/seed_passwords.js` to generate real hashes
-- ============================================================
INSERT INTO users (id_user, nama, email, password, role, id_ukm) VALUES
('USR002', 'Admin DKTV',           'dktv@gmail.com',           '$2b$10$placeholder', 'admin', 'UKM004'),
('USR003', 'Admin HIPMI',          'hipmi@gmail.com',          '$2b$10$placeholder', 'admin', 'UKM005'),
('USR004', 'Admin Kopma',          'kopma@gmail.com',          '$2b$10$placeholder', 'admin', 'UKM008'),
('USR005', 'Admin KSR PMI',        'ksrpmi@gmail.com',         '$2b$10$placeholder', 'admin', 'UKM010'),
('USR006', 'Admin Mapala',         'mapala@gmail.com',         '$2b$10$placeholder', 'admin', 'UKM011'),
('USR007', 'Admin Menwa',          'menwa@gmail.com',          '$2b$10$placeholder', 'admin', 'UKM012'),
('USR008', 'Admin Olahraga',       'olahraga@gmail.com',       '$2b$10$placeholder', 'admin', 'UKM013'),
('USR009', 'Admin PPD',            'ppd@gmail.com',            '$2b$10$placeholder', 'admin', 'UKM014'),
('USR010', 'Admin Pramuka',        'pramuka@gmail.com',        '$2b$10$placeholder', 'admin', 'UKM015'),
('USR011', 'Admin Suara Kampus',   'suarakampus@gmail.com',    '$2b$10$placeholder', 'admin', 'UKM016'),
('USR013', 'Admin Cinematography', 'cinematography@gmail.com', '$2b$10$placeholder', 'admin', 'UKM021'),
('USR014', 'Admin Panjat Tebing',  'panjattebing@gmail.com',   '$2b$10$placeholder', 'admin', 'UKM022'),
('USR015', 'Admin Musik Kampus',   'musikkampus@gmail.com',    '$2b$10$placeholder', 'admin', 'UKM023'),
('USR099', 'Mahasiswa UIN IB',     'user@gmail.com',           '$2b$10$placeholder', 'user',  NULL);


-- ============================================================
-- SEED: Barang (Kosong)
-- ============================================================
-- Data barang akan ditambahkan melalui aplikasi.
