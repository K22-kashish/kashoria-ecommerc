import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const allowedOrigins = (process.env.STORE_ORIGIN || 'http://localhost:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin(origin, done) {
  if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return done(null, true);
  return done(new Error('This origin is not allowed to access the KASHORIA preview API.'));
} }));
app.use(express.json({ limit: '1mb' }));

const route = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
let db;
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'kashoria-preview-api', database: db ? 'connected' : 'not_configured' }));

app.get('/api/products', route(async (req, res) => {
  if (!db) return res.status(503).json({ error: 'Staging database is not configured yet.' });
  const [rows] = await db.query(`
    SELECT p.id, p.name, p.description AS description, p.price,
      p.original_price AS old, p.stock,
      COALESCE(p.prep_days, '3–5 days') AS prep,
      COALESCE((SELECT c.name FROM product_categories rel JOIN categories c ON c.id=rel.category_id WHERE rel.product_id=p.id ORDER BY c.display_order LIMIT 1), 'Handmade treasures') AS category,
      (SELECT pi.url FROM product_images pi WHERE pi.product_id=p.id ORDER BY pi.sort_order,pi.id LIMIT 1) AS image,
      (SELECT GROUP_CONCAT(pc.name ORDER BY pc.id SEPARATOR '||') FROM product_colours pc WHERE pc.product_id=p.id) AS colour_list,
      CASE WHEN p.bestseller=1 THEN 'BESTSELLER' WHEN p.new_arrival=1 THEN 'NEW ARRIVAL' ELSE 'HANDMADE' END AS tag
    FROM products p
    WHERE p.active=1
    ORDER BY p.featured DESC,p.created_at DESC`);
  res.json(rows.map((row) => ({ ...row, colors: row.colour_list?.split('||').filter(Boolean) || ['Ivory'], image: row.image || 'photo-1490750967868-88aa4486c946' })));
}));

app.post('/api/orders', route(async (req, res) => {
  if (!db) return res.status(503).json({ error: 'Staging database is not configured yet.' });
  const { customer, items, coupon_code: couponCode } = req.body;
  if (!customer?.fullName || !customer?.mobile || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'Valid customer and order items are required.' });
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    let subtotal = 0;
    const checked = [];
    for (const item of items) {
      const productId = Number(item.product_id);
      const [products] = await conn.execute('SELECT id,name,price,stock FROM products WHERE id=? AND active=1 FOR UPDATE', [productId]);
      if (!products.length) throw new Error('A selected product is unavailable.');
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100 || products[0].stock < item.quantity) {
        throw new Error('A selected quantity is invalid or exceeds available stock.');
      }
      subtotal += Number(products[0].price) * item.quantity;
      checked.push({ ...item, product: products[0] });
    }
    const region = String(customer.city || '').toLowerCase() === 'ahmedabad' ? 'Ahmedabad'
      : String(customer.state || '').toLowerCase() === 'gujarat' ? 'Gujarat' : 'Other locations';
    const [rates] = await conn.execute('SELECT amount,free_over FROM shipping_rates WHERE region=?', [region]);
    const shipping = subtotal >= Number(rates[0]?.free_over || 1299) ? 0 : Number(rates[0]?.amount || 120);
    let discount = 0;
    if (couponCode) {
      const [coupons] = await conn.execute(
        'SELECT discount_type,discount_value,min_purchase,max_discount FROM coupons WHERE code=? AND active=1 AND (expires_at IS NULL OR expires_at>NOW())',
        [String(couponCode).trim().toUpperCase()]
      );
      if (coupons.length && subtotal >= Number(coupons[0].min_purchase || 0)) {
        const coupon = coupons[0];
        discount = coupon.discount_type === 'percent' ? subtotal * Number(coupon.discount_value) / 100 : Number(coupon.discount_value);
        if (coupon.max_discount != null) discount = Math.min(discount, Number(coupon.max_discount));
        discount = Math.min(subtotal, Math.round(discount));
      }
    }
    const total = Math.max(0, subtotal + shipping - discount);
    const code = `KAS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const [result] = await conn.execute(
      "INSERT INTO orders(order_code,customer_name,mobile,email,address_json,subtotal,shipping,discount,total,coupon_code,payment_status,order_status) VALUES(?,?,?,?,?,?,?,?,?,?,?,'Pending')",
      [code, customer.fullName, customer.mobile, customer.email || null, JSON.stringify(customer), subtotal, shipping, discount, total, discount ? couponCode : null, 'pending']
    );
    for (const item of checked) {
      await conn.execute(
        'INSERT INTO order_items(order_id,product_id,product_name,unit_price,quantity,colour,custom_colour,notes) VALUES(?,?,?,?,?,?,?,?)',
        [result.insertId, item.product.id, item.product.name, item.product.price, item.quantity, item.colour || '', item.custom_colour || '', item.notes || '']
      );
      await conn.execute('UPDATE products SET stock=stock-? WHERE id=?', [item.quantity, item.product.id]);
    }
    await conn.commit();
    res.status(201).json({ id: code, total, subtotal, shipping, discount, status: 'Pending', payment_status: 'pending' });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}));

app.post('/api/payments/razorpay/verify', route(async (req, res) => {
  const { order_id, payment_id, razorpay_order_id, signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return res.status(503).json({ error: 'Payment verification is not configured.' });
  const expected = crypto.createHmac('sha256', secret).update(`${razorpay_order_id}|${payment_id}`).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature || ''));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: 'Payment signature verification failed.' });
  const [result] = await db.execute("UPDATE orders SET payment_status='paid',payment_reference=? WHERE order_code=? AND razorpay_order_id=?", [payment_id, order_id, razorpay_order_id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Order or payment reference not found.' });
  res.json({ verified: true });
}));

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message || 'The request could not be completed.' });
});

async function initializeStagingDatabase(pool) {
  if (process.env.KASHORIA_PREVIEW !== 'true') return;
  const schemaPath = path.join(root, 'database', 'schema.sql');
  const seedPath = path.join(root, 'database', 'seed-preview.sql');
  const schema = (await fs.readFile(schemaPath, 'utf8'))
    .replace(/^CREATE DATABASE[^;]*;\s*/im, '')
    .replace(/^USE\s+[^;]*;\s*/im, '');
  for (const statement of schema.split(';').map((sql) => sql.trim()).filter(Boolean)) await pool.query(statement);
  const seed = await fs.readFile(seedPath, 'utf8');
  for (const statement of seed.split(';').map((sql) => sql.trim()).filter(Boolean)) await pool.query(statement);
}

const port = process.env.PORT || 4000;
if (process.env.DATABASE_URL) {
  if (!process.env.DATABASE_SSL_CA) {
    console.error('DATABASE_SSL_CA is required so the Aiven staging database certificate can be verified.');
    process.exit(1);
  }
  const ssl = { ca: process.env.DATABASE_SSL_CA, rejectUnauthorized: true };
  db = mysql.createPool(process.env.DATABASE_URL, { waitForConnections: true, connectionLimit: 10, ssl });
  try {
    await db.query('SELECT 1');
    await initializeStagingDatabase(db);
    console.log('KASHORIA preview database connected and schema is ready.');
  } catch (error) {
    console.error('Staging database initialization failed:', error.message);
    process.exit(1);
  }
} else {
  console.warn('DATABASE_URL is not set; preview API health is available, database routes will return 503.');
}
app.listen(port, () => console.log(`KASHORIA preview API listening on ${port}`));
