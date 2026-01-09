// สมมติคุณมี BASE + headers จากไฟล์ api.js เดิม
import { api } from './api';

export const adminApi = {
  metrics:   () => api.get('/api/admin/metrics'),
  // categories
  listCats:  () => api.get('/api/admin/categories'),
  addCat:    (body) => api.post('/api/admin/categories', body),
  updateCat: (id, body) => api.put(`/api/admin/categories/${id}`, body),
  delCat:    (id) => api.del(`/api/admin/categories/${id}`),

  // products
  listProducts: () => api.get('/api/admin/products'),
  addProduct:   (body) => api.post('/api/admin/products', body),
  updateProduct:(id, body) => api.put(`/api/admin/products/${id}`, body),
  delProduct:   (id) => api.del(`/api/admin/products/${id}`),

  // orders
  listOrders:   () => api.get('/api/admin/orders'),
  updateOrderStatus: (id, status) => api.put(`/api/admin/orders/${id}/status`, { status }), // ถ้าใช้ PATCH เปลี่ยนเป็น patch ได้
  deleteOrder: (id) => api.del(`/api/admin/orders/${id}`),   // <-- เพิ่มบรรทัดนี้
};
