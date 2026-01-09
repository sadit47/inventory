import { Router } from 'express';
import multer from 'multer';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, 'uploads/products'),
  filename: (_req, file, cb) => cb(null, Date.now() + '_' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage });

router.post('/product', upload.single('image'), (req, res) => {
  res.json({ path: `/uploads/products/${req.file.filename}` });
});

export default router;
