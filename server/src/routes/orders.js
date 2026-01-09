// server/src/routes/orders.js
import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// POST /api/orders  — สร้างออเดอร์
router.post('/', auth(), async (req, res) => {
  const userId = req.user.id;
  const { items = [] } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'No items' });
  }

  const total = items.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 0), 0);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // ✅ ใช้คอลัมน์ total
    const [ordRes] = await conn.query(
      `INSERT INTO orders (user_id, total, status, created_at)
       VALUES (?,?, 'pending', NOW())`,
      [userId, total]
    );
    const orderId = ordRes.insertId;

    for (const it of items) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, qty, price)
         VALUES (?,?,?,?)`,
        [orderId, it.product_id, it.qty, it.price]
      );
      await conn.query(
        `UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?`,
        [it.qty, it.product_id]
      );
    }

    await conn.commit();
    res.json({ order_id: orderId });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ error: 'Create order failed' });
  } finally {
    conn.release();
  }
});

// GET /api/orders — ลูกค้าเห็นของตัวเอง, แอดมินเห็นทั้งหมด
router.get('/', auth(), async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      const [r] = await pool.query(
        `SELECT o.id, o.user_id, u.email,
                o.total AS total, o.status, o.created_at
         FROM orders o
         JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC`
      );
      rows = r;
    } else {
      const [r] = await pool.query(
        `SELECT o.id,
                o.total AS total, o.status, o.created_at
         FROM orders o
         WHERE o.user_id = ?
         ORDER BY o.created_at DESC`,
        [req.user.id]
      );
      rows = r;
    }
    res.json({ orders: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Fetch orders failed' });
  }
});

// (ออปชัน) GET /api/orders/:id — รายละเอียดออเดอร์
router.get('/:id', auth(), async (req, res) => {
  try {
    const orderId = req.params.id;
    const [ords] = await pool.query(
      `SELECT id, user_id, total, status, created_at
       FROM orders WHERE id = ?`,
      [orderId]
    );
    if (!ords.length) return res.status(404).json({ error: 'Not found' });

    const order = ords[0];
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const [items] = await pool.query(
      `SELECT oi.product_id, p.name, oi.qty, oi.price
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    order.items = items;
    res.json(order);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Fetch order detail failed' });
  }
});

export default router;
