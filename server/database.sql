-- ============================
-- Hexagon Store - Database SQL
-- Jalankan di phpMyAdmin atau MySQL CLI
-- ============================

-- 1. Buat & pilih database
CREATE DATABASE IF NOT EXISTS hexagon_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hexagon_store;

-- 2. Tabel orders (header pesanan)
CREATE TABLE IF NOT EXISTS orders (
  id           VARCHAR(20)  PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(100) NOT NULL,
  phone        VARCHAR(20),
  address      TEXT,
  note         TEXT,
  payment      VARCHAR(20),
  subtotal     INT          DEFAULT 0,
  shipping     INT          DEFAULT 0,
  total        INT          DEFAULT 0,
  status       VARCHAR(50)  DEFAULT 'Menunggu Pembayaran',
  order_date   VARCHAR(100),
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel order_items (detail produk per pesanan)
CREATE TABLE IF NOT EXISTS order_items (
  id           INT          AUTO_INCREMENT PRIMARY KEY,
  order_id     VARCHAR(20)  NOT NULL,
  product_id   VARCHAR(50),
  name         VARCHAR(200),
  category     VARCHAR(100),
  price        INT,
  qty          INT,
  selected_color VARCHAR(50),
  FOREIGN KEY  (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ============================
-- Contoh query berguna
-- ============================

-- Lihat semua order
-- SELECT * FROM orders ORDER BY created_at DESC;

-- Lihat detail item per order
-- SELECT o.id, o.name, o.email, o.total, o.status,
--        i.name AS produk, i.qty, i.price
-- FROM orders o
-- JOIN order_items i ON o.id = i.order_id
-- ORDER BY o.created_at DESC;

-- Update status order
-- UPDATE orders SET status = 'Lunas' WHERE id = 'HEX-12345678';

-- Total pendapatan
-- SELECT SUM(total) AS total_pendapatan FROM orders WHERE status = 'Lunas';

-- Order hari ini
-- SELECT * FROM orders WHERE DATE(created_at) = CURDATE();
