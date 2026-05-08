-- ============================================================
-- DB UKM UIN Imam Bonjol Padang
-- Schema + Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS ukm_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ukm_db;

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
('UKM003', 'UKM Tarung Derajat',   'Unit Kegiatan Mahasiswa Tarung Derajat',   'https://loremflickr.com/400/300/martialarts,karate',        'Aktif'),
('UKM004', 'UKM DKTV',           'Unit Kegiatan Mahasiswa Dakwah dan TV',    'https://loremflickr.com/400/300/camera,broadcasting',       'Aktif'),
('UKM005', 'UKM HIPMI',          'Himpunan Pengusaha Muda Indonesia',         'https://loremflickr.com/400/300/business,meeting',          'Aktif'),
('UKM008', 'UKM Kopma',          'Koperasi Mahasiswa',                        'https://loremflickr.com/400/300/shop,store',                'Aktif'),
('UKM010', 'UKM KSR PMI',        'Korps Sukarela PMI',                        'https://loremflickr.com/400/300/medical,hospital',          'Aktif'),
('UKM011', 'UKM Mapala',         'Mahasiswa Pecinta Alam',                    'https://loremflickr.com/400/300/mountain,hiking',           'Aktif'),
('UKM012', 'UKM Menwa',          'Resimen Mahasiswa',                         'https://loremflickr.com/400/300/military,army',             'Aktif'),
('UKM013', 'UKM Olahraga',       'Unit Kegiatan Mahasiswa Olahraga',          'https://loremflickr.com/400/300/sports,stadium',            'Aktif'),
('UKM014', 'UKM PPD',            'Pengembangan Pribadi dan Dakwah',           'https://loremflickr.com/400/300/mosque,islam',              'Aktif'),
('UKM015', 'UKM Pramuka',        'Gerakan Pramuka UIN IB',                    'https://loremflickr.com/400/300/scout,camping',             'Aktif'),
('UKM016', 'UKM Suara Kampus',   'Pers Mahasiswa Suara Kampus',               'https://loremflickr.com/400/300/newspaper,journalism',      'Aktif'),
('UKM018', 'UKM Tapak Suci',     'Unit Pencak Silat Tapak Suci',              'https://loremflickr.com/400/300/pencaksilat,fighter',       'Aktif'),
('UKM021', 'UKM Cinematography', 'Unit Sinematografi Kampus',                 'https://loremflickr.com/400/300/cinema,movie',              'Aktif'),
('UKM022', 'UKM Panjat Tebing',  'Unit Panjat Tebing',                        'https://loremflickr.com/400/300/climbing,bouldering',       'Aktif'),
('UKM023', 'UKM Musik Kampus',   'Unit Kegiatan Musik Kampus',                'https://loremflickr.com/400/300/music,band,guitar',         'Aktif');


-- ============================================================
-- SEED: Users  (passwords are bcrypt of the plain-text below)
-- Plain-text → bcrypt (cost 10):
--   "123"    → $2b$10$XqzJ0V6a5P5y6wV3V3e6gOe2XG8k8K9w3z5v5x5v5x5v5x5v5EXAMPLE
-- NOTE: Run `node database/seed_passwords.js` to generate real hashes
-- ============================================================
INSERT INTO users (id_user, nama, email, password, role, id_ukm) VALUES
('USR001', 'Admin Tarung Derajat', 'tarungderajat@gmail.com', '$2b$10$placeholder', 'admin', 'UKM003'),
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
('USR012', 'Admin Tapak Suci',     'tapaksuci@gmail.com',      '$2b$10$placeholder', 'admin', 'UKM018'),
('USR013', 'Admin Cinematography', 'cinematography@gmail.com', '$2b$10$placeholder', 'admin', 'UKM021'),
('USR014', 'Admin Panjat Tebing',  'panjattebing@gmail.com',   '$2b$10$placeholder', 'admin', 'UKM022'),
('USR015', 'Admin Musik Kampus',   'musikkampus@gmail.com',    '$2b$10$placeholder', 'admin', 'UKM023'),
('USR099', 'Mahasiswa UIN IB',     'user@gmail.com',           '$2b$10$placeholder', 'user',  NULL);


-- ============================================================
-- SEED: Barang
-- ============================================================
INSERT INTO barang (id_barang, nama_barang, id_ukm, harga, status) VALUES
-- UKM003 Tarung Derajat
('B007', 'Matras Latihan',           'UKM003', 150000, 'tersedia'),
('B008', 'Seragam Tarung Derajat',   'UKM003', 120000, 'tersedia'),
('B009', 'Pelindung Tangan & Kaki',  'UKM003', 100000, 'tersedia'),
-- UKM004 DKTV
('B010', 'Kamera Video',             'UKM004', 1500000,'tersedia'),
('B011', 'Tripod',                   'UKM004', 250000, 'tersedia'),
('B012', 'Lampu Studio',             'UKM004', 350000, 'tersedia'),
-- UKM005 HIPMI
('B013', 'Laptop',                   'UKM005', 5500000,'tersedia'),
('B014', 'Proyektor',                'UKM005', 1000000,'tersedia'),
('B015', 'Whiteboard',               'UKM005', 500000, 'tersedia'),
-- UKM008 Kopma
('B022', 'Buku Kas',                 'UKM008', 50000,  'tersedia'),
('B023', 'Formulir Anggota',         'UKM008', 20000,  'tersedia'),
('B024', 'Laptop',                   'UKM008', 5000000,'tersedia'),
-- UKM010 KSR PMI
('B028', 'Kotak P3K',                'UKM010', 100000, 'tersedia'),
('B029', 'Tandu Portable',           'UKM010', 150000, 'tersedia'),
('B030', 'Simulator Darah',          'UKM010', 200000, 'tersedia'),
-- UKM011 Mapala
('B031', 'Tali Panjat',              'UKM011', 100000, 'tersedia'),
('B032', 'Carrier',                  'UKM011', 500000, 'tersedia'),
('B033', 'Matras Hiking',            'UKM011', 75000,  'tersedia'),
-- UKM012 Menwa
('B034', 'Seragam Menwa',            'UKM012', 200000, 'tersedia'),
('B035', 'Topi Militer',             'UKM012', 50000,  'tersedia'),
('B036', 'Tongkat Latihan',          'UKM012', 80000,  'tersedia'),
-- UKM013 Olahraga
('B037', 'Bola Sepak',               'UKM013', 150000, 'tersedia'),
('B038', 'Net Voli',                 'UKM013', 100000, 'tersedia'),
('B039', 'Ring Basket',              'UKM013', 120000, 'tersedia'),
-- UKM014 PPD
('B040', 'Buku Pengembangan Diri',   'UKM014', 50000,  'tersedia'),
('B041', 'Kertas Formulir',          'UKM014', 10000,  'tersedia'),
('B042', 'Laptop',                   'UKM014', 5000000,'tersedia'),
-- UKM015 Pramuka
('B043', 'Tenda Pramuka',            'UKM015', 250000, 'tersedia'),
('B044', 'Kompas',                   'UKM015', 50000,  'tersedia'),
('B045', 'Matras Lapangan',          'UKM015', 80000,  'tersedia'),
-- UKM016 Suara Kampus
('B046', 'Speaker',                  'UKM016', 150000, 'tersedia'),
('B047', 'Mic Wireless',             'UKM016', 200000, 'tersedia'),
('B048', 'Mixer Audio',              'UKM016', 350000, 'tersedia'),
-- UKM018 Tapak Suci
('B052', 'Seragam Tapak Suci',       'UKM018', 120000, 'tersedia'),
('B053', 'Matras Latihan',           'UKM018', 150000, 'tersedia'),
('B054', 'Pelindung Tangan',         'UKM018', 80000,  'tersedia'),
-- UKM021 Cinematography
('B061', 'Kamera DSLR',              'UKM021', 2500000,'tersedia'),
('B062', 'Gimbal',                   'UKM021', 500000, 'tersedia'),
('B063', 'Lampu LED',                'UKM021', 250000, 'tersedia'),
-- UKM022 Panjat Tebing
('B064', 'Tali Panjat',              'UKM022', 100000, 'tersedia'),
('B065', 'Harness',                  'UKM022', 150000, 'tersedia'),
('B066', 'Carabiner',                'UKM022', 50000,  'tersedia'),
-- UKM023 Musik Kampus
('B067', 'Gitar Akustik',            'UKM023', 500000, 'tersedia'),
('B068', 'Keyboard',                 'UKM023', 700000, 'tersedia'),
('B069', 'Drum Set Mini',            'UKM023', 1000000,'tersedia');
