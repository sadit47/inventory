import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
  res.json(rows);
});

router.post('/', auth('admin'), async (req, res) => {
  const { name } = req.body;
  await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
  res.status(201).json({ message: 'created' });
});

router.put('/:id', auth('admin'), async (req, res) => {
  const { name } = req.body;
  await pool.query('UPDATE categories SET name=? WHERE id=?', [name, req.params.id]);
  res.json({ message: 'updated' });
});

router.delete('/:id', auth('admin'), async (req, res) => {
  await pool.query('DELETE FROM categories WHERE id=?', [req.params.id]);
  res.json({ message: 'deleted' });
});

export default router;
