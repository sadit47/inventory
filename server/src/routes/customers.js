import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// แอดมินดูรายชื่อลูกค้าทั้งหมด
router.get('/', auth('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT u.id, u.email, c.full_name, c.phone
      FROM users u
      LEFT JOIN customers c ON c.user_id = u.id
      WHERE u.role = 'customer'
      ORDER BY u.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ดูโปรไฟล์ของตัวเอง
router.get('/me', auth(), async (req, res) => {
  try {
    const [[row]] = await pool.query(`
      SELECT
        u.id AS user_id,
        u.email,
        u.role,
        c.full_name,
        c.phone,
        c.address
      FROM users u
      LEFT JOIN customers c ON c.user_id = u.id
      WHERE u.id = ?
      LIMIT 1
    `, [req.user.id]);

    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// อัปเดตโปรไฟล์ของตัวเอง
router.put('/me', auth(), async (req, res) => {
  try {
    const { full_name, phone, address } = req.body;
    await pool.query(
      'UPDATE customers SET full_name=?, phone=?, address=? WHERE user_id=?',
      [full_name || '', phone || '', address || '', req.user.id]
    );
    res.json({ message: 'updated' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
