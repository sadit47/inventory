import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import { absoluteUrl } from '../utils/url.js';

const router = Router();

/* ===========================
   Multer config (อัปโหลดรูป)
   เก็บไฟล์ไว้ที่ uploads/products
   ชื่อไฟล์ = เวลา_ชื่อไฟล์เดิม(แทนช่องว่างด้วย _)
=========================== */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, 'uploads/products'),
  filename: (_req, file, cb) => {
    const safe = Date.now() + '_' + file.originalname.replace(/\s+/g, '_');
    cb(null, safe);
  }
});
const upload = multer({ storage });

/* ===========================
   GET /api/products
   รายการสินค้า + thumbnail (URL เต็ม)
=========================== */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
      ORDER BY p.created_at DESC
    `);

    for (const p of rows) {
      const [imgs] = await pool.query(
        'SELECT image_path FROM product_images WHERE product_id=? ORDER BY id LIMIT 1',
        [p.id]
      );

      // รองรับทั้งเคสที่บันทึกเป็นเว็บพาธแล้ว และเคสเก่าที่เป็นไฟล์พาธระบบ
      let raw = imgs[0]?.image_path || null;
      if (raw && !raw.startsWith('/uploads/') && !/^https?:\/\//i.test(raw)) {
        raw = '/uploads/products/' + path.basename(raw);
      }

      p.thumbnail = absoluteUrl(req, raw);
    }

    res.json(rows);
  } catch (err) {
    console.error('GET /products error:', err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ===========================
   GET /api/products/:id
   รายละเอียดสินค้า + รูปทั้งหมด (URL เต็ม)
=========================== */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });

    const product = rows[0];

    const [imgs] = await pool.query(
      'SELECT image_path FROM product_images WHERE product_id=? ORDER BY id',
      [product.id]
    );

    product.images = imgs.map(i => {
      let raw = i.image_path || null;
      if (raw && !raw.startsWith('/uploads/') && !/^https?:\/\//i.test(raw)) {
        raw = '/uploads/products/' + path.basename(raw);
      }
      return absoluteUrl(req, raw);
    });

    res.json(product);
  } catch (err) {
    console.error('GET /products/:id error:', err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ===========================
   POST /api/products
   สร้างสินค้า + อัปโหลดรูป (admin เท่านั้น)
   บันทึก image_path เป็น "เว็บพาธ" เช่น /uploads/products/xxx.jpg
=========================== */
router.post('/', auth('admin'), upload.array('images', 5), async (req, res) => {
  try {
    const { category_id, name, description, price, stock } = req.body;

    const [result] = await pool.query(
      'INSERT INTO products (category_id, name, description, price, stock) VALUES (?,?,?,?,?)',
      [category_id || null, name, description || '', price ?? 0, stock ?? 0]
    );
    const productId = result.insertId;

    // เก็บเป็น "เว็บพาธ" เสมอ เพื่อให้ฝั่งเว็บเรียกได้ตรง ๆ
    for (const f of (req.files || [])) {
      const webPath = `/uploads/products/${f.filename}`;
      await pool.query(
        'INSERT INTO product_images (product_id, image_path) VALUES (?,?)',
        [productId, webPath]
      );
    }

    res.status(201).json({ id: productId });
  } catch (err) {
    console.error('POST /products error:', err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ===========================
   PUT /api/products/:id
   อัปเดตข้อมูลสินค้า (admin)
=========================== */
router.put('/:id', auth('admin'), async (req, res) => {
  try {
    const { category_id, name, description, price, stock, is_active } = req.body;

    await pool.query(
      'UPDATE products SET category_id=?, name=?, description=?, price=?, stock=?, is_active=? WHERE id=?',
      [category_id || null, name, description || '', price ?? 0, stock ?? 0, (is_active ?? 1), req.params.id]
    );

    res.json({ message: 'updated' });
  } catch (err) {
    console.error('PUT /products/:id error:', err);
    res.status(500).json({ error: 'server error' });
  }
});

/* ===========================
   DELETE /api/products/:id
   ลบสินค้า (admin)
=========================== */
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    // ลบรูปที่ผูกอยู่ด้วย (ถ้ามี requirement ให้ลบ record ใน product_images)
    await pool.query('DELETE FROM product_images WHERE product_id=?', [req.params.id]);
    await pool.query('DELETE FROM products WHERE id=?', [req.params.id]);
    res.json({ message: 'deleted' });
  } catch (err) {
    console.error('DELETE /products/:id error:', err);
    res.status(500).json({ error: 'server error' });
  }
});

export default router;
