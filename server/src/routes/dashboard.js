import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/summary', auth('admin'), async (_req, res) => {
  const [[sales]] = await pool.query(`
    SELECT IFNULL(SUM(total),0) as total_sales
    FROM orders
    WHERE status IN ('paid','shipped','completed')
  `);
  const [[orders]] = await pool.query(`SELECT COUNT(*) as order_count FROM orders`);
  const [[products]] = await pool.query(`SELECT COUNT(*) as product_count FROM products`);
  res.json({
    total_sales: Number(sales.total_sales),
    order_count: Number(orders.order_count),
    product_count: Number(products.product_count)
  });
});

export default router;
