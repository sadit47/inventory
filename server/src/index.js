// server/src/index.js  (หรือ server.js ตามโปรเจกต์คุณ)
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './config/db.js';

import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';        // <<<<<<
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import customerRoutes from './routes/customers.js';
import orderRoutes from './routes/orders.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: corsOrigin, credentials: true }));

app.use(morgan('dev'));
app.use(express.json());

// static รูป
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ping
app.get('/api/ping', async (_req, res) => {
  const [rows] = await pool.query('SELECT NOW() now');
  res.json({ ok: true, now: rows[0].now });
});

// routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);                // <<<<<< สำคัญ
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);

const port = process.env.PORT || 5000;
app.listen(port, "0.0.0.0", () => console.log(`API running on port ${port}`));
