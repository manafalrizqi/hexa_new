require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

// Serve static files from the parent directory (frontend)
app.use(express.static(path.join(__dirname, '../')));

// Root route - serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

// ===========================
// MySQL Connection Pool
// ===========================
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'hexagon_store',
  waitForConnections: true,
  connectionLimit: 10
});

// ===========================
// Auto-create tables if not exist
// ===========================
async function initDB() {
  const conn = await pool.getConnection();
  try {
    // Table: orders
    await conn.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(20) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        address TEXT,
        note TEXT,
        payment VARCHAR(20),
        subtotal INT DEFAULT 0,
        shipping INT DEFAULT 0,
        total INT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Menunggu Pembayaran',
        order_date VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table: order_items
    await conn.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(20) NOT NULL,
        product_id VARCHAR(50),
        name VARCHAR(200),
        category VARCHAR(100),
        price INT,
        qty INT,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Database tables ready.');
  } finally {
    conn.release();
  }
}

// ===========================
// Nodemailer Transporter
// ===========================
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// ===========================
// Helpers
// ===========================
function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
}

function buildEmailHTML(order) {
  const paymentLabels = { qris: 'QRIS', gopay: 'GoPay', dana: 'DANA' };
  const payLabel = paymentLabels[order.payment] || order.payment;
  const itemRows = order.items.map(item => `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #f3f4f6;">
        <div style="font-weight:700;">${item.name}</div>
        ${item.selectedColor ? `<div style="font-size:11px;color:#6b7280;">Warna: ${item.selectedColor}</div>` : ''}
      </td>
      <td style="padding:10px;border-bottom:1px solid #f3f4f6;text-align:center;">${item.qty}</td>
      <td style="padding:10px;border-bottom:1px solid #f3f4f6;text-align:right;font-weight:700;">${formatRupiah(item.price * item.qty)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:30px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e3a8a,#3b82f6);padding:40px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:900;">HEXAGON STORE</h1>
      <p style="color:#bfdbfe;margin:8px 0 0;font-size:14px;">Konfirmasi Pesanan #${order.id}</p>
    </div>
    <div style="padding:32px;">
      <h2 style="font-size:20px;font-weight:800;color:#1f2937;margin:0 0 8px;">Hai, ${order.name}! 👋</h2>
      <p style="color:#6b7280;font-size:14px;line-height:1.6;margin:0 0 24px;">
        Terima kasih sudah belanja di <strong>Hexagon Store</strong>! Pesananmu sudah kami terima dan sedang diproses. Tim kami akan konfirmasi via WhatsApp dalam 1×24 jam.
      </p>
      <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:20px;">
        <h3 style="margin:0 0 12px;font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;">Detail Order</h3>
        <p style="font-size:14px;margin:4px 0;"><span style="color:#9ca3af;">No. Order:</span> <strong style="color:#1e3a8a;">${order.id}</strong></p>
        <p style="font-size:14px;margin:4px 0;"><span style="color:#9ca3af;">Pembayaran:</span> <strong>${payLabel}</strong></p>
        <p style="font-size:14px;margin:4px 0;"><span style="color:#9ca3af;">Status:</span> <strong style="color:#d97706;">⏳ ${order.status}</strong></p>
      </div>
      <h3 style="font-size:13px;font-weight:700;color:#6b7280;text-transform:uppercase;margin-bottom:10px;">Item Pesanan</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <thead><tr style="background:#eff6ff;">
          <th style="padding:10px;text-align:left;font-weight:700;color:#1e3a8a;">Produk</th>
          <th style="padding:10px;text-align:center;font-weight:700;color:#1e3a8a;">Qty</th>
          <th style="padding:10px;text-align:right;font-weight:700;color:#1e3a8a;">Total</th>
        </tr></thead>
        <tbody>${itemRows}</tbody>
      </table>
      <div style="background:#eff6ff;border-radius:12px;padding:16px;margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;color:#6b7280;margin-bottom:6px;">
          <span>Subtotal</span><span>${formatRupiah(order.subtotal)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;color:#6b7280;margin-bottom:10px;">
          <span>Ongkir</span><span style="color:#10b981;">${order.shipping === 0 ? 'GRATIS' : formatRupiah(order.shipping)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:900;">
          <span>TOTAL</span><span style="color:#1e3a8a;">${formatRupiah(order.total)}</span>
        </div>
      </div>
      <div style="background:#f0fdf4;border-radius:12px;padding:16px;margin-bottom:20px;font-size:13px;">
        <strong style="color:#15803d;">📦 Alamat:</strong>
        <p style="margin:6px 0 0;color:#374151;">${order.address || '-'}</p>
        ${order.note ? `<p style="margin:6px 0 0;"><strong>📝 Catatan:</strong> ${order.note}</p>` : ''}
      </div>
      <p style="color:#9ca3af;font-size:12px;text-align:center;">
        Butuh bantuan? WhatsApp kami di <a href="https://wa.me/6285852821895" style="color:#3b82f6;">+62 858-5282-1895</a>
      </p>
    </div>
    <div style="background:#1f2937;padding:16px;text-align:center;">
      <p style="color:#6b7280;font-size:11px;margin:0;">© 2026 HEXAGON BRAND INDONESIA. ALL RIGHTS RESERVED.</p>
    </div>
  </div>
</body></html>`;
}

// ===========================
// API Routes
// ===========================

// POST /api/checkout — Save order to MySQL & send email
app.post('/api/checkout', async (req, res) => {
  const order = req.body;

  if (!order.name || !order.email || !order.items || !order.total) {
    return res.status(400).json({ success: false, message: 'Data order tidak lengkap.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
    return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
  }

  const conn = await pool.getConnection();
  try {
    // Insert order header
    await conn.query(
      `INSERT INTO orders (id, name, email, phone, address, note, payment, subtotal, shipping, total, status, order_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [order.id, order.name, order.email, order.phone || '', order.address || '',
       order.note || '', order.payment, order.subtotal, order.shipping,
       order.total, order.status || 'Menunggu Pembayaran', order.date]
    );

    // Insert order items
    for (const item of order.items) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, name, category, price, qty, selected_color) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [order.id, item.id, item.name, item.category || '', item.price, item.qty, item.selectedColor || null]
      );
    }

    console.log(`[DB] Order ${order.id} saved to MySQL.`);
  } catch (dbErr) {
    conn.release();
    console.error('[DB ERROR]', dbErr.message);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan ke database.', error: dbErr.message });
  } finally {
    conn.release();
  }

  // Send email confirmation
  try {
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'Hexagon Store'}" <${process.env.FROM_EMAIL}>`,
      to: order.email,
      subject: `✅ Konfirmasi Pesanan #${order.id} — Hexagon Store`,
      html: buildEmailHTML(order)
    });
    console.log(`[EMAIL] Sent to ${order.email}`);
    res.json({ success: true, message: 'Order disimpan & email terkirim!', orderId: order.id });
  } catch (mailErr) {
    console.error('[EMAIL ERROR]', mailErr.message);
    res.json({ success: true, message: 'Order disimpan. Email gagal terkirim.', orderId: order.id, emailError: mailErr.message });
  }
});

// GET /api/orders — List all orders with items
app.get('/api/orders', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [orders] = await conn.query('SELECT * FROM orders ORDER BY created_at DESC');
    for (const o of orders) {
      const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [o.id]);
      o.items = items;
    }
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// GET /api/orders/:id
app.get('/api/orders/:id', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });
    const order = rows[0];
    const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    order.items = items;
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// PATCH /api/orders/:id/status — Update order status
app.patch('/api/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ success: false, message: 'Status wajib diisi.' });
  const conn = await pool.getConnection();
  try {
    await conn.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: `Status updated to: ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// GET /health
app.get('/health', async (req, res) => {
  try {
    const conn = await pool.getConnection();
    conn.release();
    res.json({ status: 'OK', database: 'MySQL Connected', time: new Date().toISOString() });
  } catch {
    res.status(500).json({ status: 'ERROR', database: 'MySQL Disconnected' });
  }
});

// ===========================
// Start Server
// ===========================
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Hexagon Backend  → http://localhost:${PORT}`);
    console.log(`🗄️  Database MySQL   → ${process.env.DB_NAME}@${process.env.DB_HOST}`);
    console.log(`\n📋 API Endpoints:`);
    console.log(`   POST  /api/checkout`);
    console.log(`   GET   /api/orders`);
    console.log(`   GET   /api/orders/:id`);
    console.log(`   PATCH /api/orders/:id/status`);
    console.log(`   GET   /health\n`);
  });
}).catch(err => {
  console.error('❌ Failed to connect to MySQL:', err.message);
  console.error('Pastikan XAMPP MySQL sudah aktif dan .env sudah dikonfigurasi!');
  process.exit(1);
});
