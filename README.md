# Inventory App (React + Node.js + MySQL)

สตาร์ทเทมเพลตสำหรับระบบคลังสินค้า:
- Frontend: React (Vite)
- Backend: Node.js (Express)
- Database: MySQL (XAMPP/MariaDB)

## ขั้นตอนติดตั้ง

### 1) Database (XAMPP)
- เปิด XAMPP → Start MySQL
- เข้า phpMyAdmin แล้วรันไฟล์ `db/schema.sql` เพื่อสร้างฐานข้อมูลและตาราง

### 2) Backend
```bash
cd server
cp .env.example .env  # แก้ค่านี้ได้ตามเครื่อง
npm install
npm run dev
```
API จะรันที่ `http://localhost:5000`

### 3) Frontend
```bash
cd ../client
npm install
npm run dev
```
Frontend จะรันที่ `http://localhost:5173` และ Proxy ไปยัง `/api` ของ backend

### 4) สร้างแอดมินคนแรก
สมัครผู้ใช้ปกติก่อน จากนั้นใน phpMyAdmin:
```sql
UPDATE users SET role='admin' WHERE email='อีเมลของคุณ';
```

> โฟลเดอร์อัปโหลดรูป: `server/uploads/products`
