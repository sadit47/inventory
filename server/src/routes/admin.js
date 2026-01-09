// server/src/routes/admin.js
import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = Router();

/* ------------------------------ Helpers ------------------------------ */
function toNumberOrZero(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/* =========================== Dashboard Metrics =========================== */
// GET /api/admin/metrics
router.get('/metrics', auth(), requireRole('admin'), async (_req, res) => {
  // totalRevenue, orderCount, orders by status, sales in last 7 days
  const [[{ totalRevenue }]] = await pool.query(
    `SELECT COALESCE(SUM(total),0) AS totalRevenue FROM orders`
  );
  const [[{ orderCount }]] = await pool.query(
    `SELECT COUNT(*) AS orderCount FROM orders`
  );
  const [byStatus] = await pool.query(
    `SELECT status, COUNT(*) AS cnt
     FROM orders
     GROUP BY status
     ORDER BY status`
  );
  const [daily] = await pool.query(
    `SELECT DATE(created_at) AS d, SUM(total) AS total
       FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY d`
  );

  res.json({
    totalRevenue: Number(totalRevenue) || 0,
    orderCount: Number(orderCount) || 0,
    byStatus,
    daily,
  });
});

/* ============================== Categories ============================== */
// GET /api/admin/categories
router.get('/categories', auth(), requireRole('admin'), async (_req, res) => {
  const [rows] = await pool.query(`SELECT * FROM categories ORDER BY id DESC`);
  res.json(rows);
});

// POST /api/admin/categories
router.post('/categories', auth(), requireRole('admin'), async (req, res) => {
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });

  await pool.query(`INSERT INTO categories (name) VALUES (?)`, [name.trim()]);
  res.status(201).json({ message: 'created' });
});

// PUT /api/admin/categories/:id
router.put('/categories/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;

  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid id' });
  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });

  await pool.query(`UPDATE categories SET name=? WHERE id=?`, [name.trim(), id]);
  res.json({ message: 'updated' });
});

// DELETE /api/admin/categories/:id
// กันพลาด: เคลียร์ products.category_id ก่อน แล้วค่อยลบ (รองรับกรณี FK เป็น RESTRICT)
router.delete('/categories/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid id' });

  await pool.query(`UPDATE products SET category_id=NULL WHERE category_id=?`, [id]);
  const [result] = await pool.query(`DELETE FROM categories WHERE id=?`, [id]);

  if (result.affectedRows === 0) return res.status(404).json({ error: 'Category not found' });
  res.json({ message: 'deleted' });
});

/* =============================== Products =============================== */
// GET /api/admin/products
// แอดมินเห็นทั้งหมด + บอกได้ว่าสินค้าชิ้นนั้น "ลบจริง" ได้หรือไม่ (ถ้ามี order อ้างอยู่ให้ can_delete=false)
router.get('/products', auth(), requireRole('admin'), async (_req, res) => {
  const [rows] = await pool.query(`
    SELECT
      p.*,
      c.name AS category_name,
      (SELECT COUNT(*) FROM order_items oi WHERE oi.product_id = p.id) AS order_ref_count
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.id DESC
  `);

  const mapped = rows.map(r => ({
    ...r,
    can_delete: Number(r.order_ref_count) === 0
  }));

  res.json(mapped);
});

// POST /api/admin/products
router.post('/products', auth(), requireRole('admin'), async (req, res) => {
  let { category_id, name, description, price, stock, is_active = 1 } = req.body;

  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });

  price = toNumberOrZero(price);
  stock = toNumberOrZero(stock);
  is_active = is_active ? 1 : 0;

  await pool.query(
    `INSERT INTO products (category_id, name, description, price, stock, is_active)
     VALUES (?,?,?,?,?,?)`,
    [category_id || null, name.trim(), description || '', price, stock, is_active]
  );
  res.status(201).json({ message: 'created' });
});

// PUT /api/admin/products/:id
router.put('/products/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid id' });

  const { category_id, name, description } = req.body;
  const price = toNumberOrZero(req.body.price);
  const stock = toNumberOrZero(req.body.stock);
  const is_active = req.body.is_active ? 1 : 0;

  await pool.query(
    `UPDATE products
       SET category_id=?,
           name=?,
           description=?,
           price=?,
           stock=?,
           is_active=?
     WHERE id=?`,
    [category_id || null, name, description || '', price, stock, is_active, id]
  );
  res.json({ message: 'updated' });
});

// DELETE /api/admin/products/:id
// ถ้ามีออร์เดอร์อ้างอยู่ → soft delete (is_active=0) แทน
router.delete('/products/:id', auth(), requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid id' });

  const [[row]] = await pool.query(
    `SELECT COUNT(*) AS refCnt FROM order_items WHERE product_id=?`,
    [id]
  );

  if (Number(row.refCnt) > 0) {
    await pool.query(`UPDATE products SET is_active=0 WHERE id=?`, [id]);
    return res.json({ message: 'deactivated' });
  }

  await pool.query(`DELETE FROM products WHERE id=?`, [id]);
  res.json({ message: 'deleted' });
});

/* ================================ Orders ================================= */
// GET /api/admin/orders  (admin only)
router.get('/orders', auth(), requireRole('admin'), async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT 
        o.id,
        o.user_id,
        o.total AS total,
        o.status,
        o.created_at,
        u.email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC`
  );
  res.json(rows);
});

// PUT /api/admin/orders/:id/status  (admin only)
router.put('/orders/:id/status', auth(), requireRole('admin'), async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid id' });

  const allowed = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  await pool.query(`UPDATE orders SET status=? WHERE id=?`, [status, id]);
  res.json({ success: true });
});

// ลบออเดอร์ (admin เท่านั้น)
// ลบ order_items ก่อน แล้วค่อยลบ orders เพื่อไม่ติด FK
router.delete('/orders/:id', auth(), requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM order_items WHERE order_id=?', [id]);
  await pool.query('DELETE FROM orders WHERE id=?', [id]);
  res.json({ success: true });
});

export default router;
