import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Catalog from "./pages/Catalog";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderSuccess from "./pages/OrderSuccess";
import Login from "./pages/Login";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProductsPage from "./pages/admin/ProductsPage";
import CategoriesPage from "./pages/admin/CategoriesPage";
import OrdersPage from "./pages/admin/OrdersPage";

// ===== Helpers =====
function getToken() {
  return localStorage.getItem("token");
}

// Base64URL-safe decode
function parseJwt(token) {
  try {
    const [, payload] = token.split(".");
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(b64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function getPayload() {
  const t = getToken();
  if (!t) return null;
  return parseJwt(t);
}

// ต้องล็อกอินก่อน
function RequireAuth({ children }) {
  const t = getToken();
  if (!t) return <Navigate to="/login" replace />;

  const p = getPayload();
  if (!p) return <Navigate to="/login" replace />;

  if (p.exp && Date.now() >= p.exp * 1000) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }
  return children;
}

// ต้องมี role ที่กำหนด; ถ้าไม่ตรง → ส่งไปหน้าตาม role จริง
function RequireRole({ role, children }) {
  const p = getPayload();
  if (!p) return <Navigate to="/login" replace />;

  if (role && p.role !== role) {
    const fallback = p.role === "admin" ? "/admin" : "/";
    return <Navigate to={fallback} replace />;
  }
  return children;
}

// หน้า public-only: ถ้ามี token แล้วให้เด้งเข้าหน้าตาม role จริง
function PublicOnlyRoute({ children }) {
  const p = getPayload();
  if (p) {
    return <Navigate to={p.role === "admin" ? "/admin" : "/"} replace />;
  }
  return children;
}

export default function App() {
  // ธีม light/dark (ดึงจาก localStorage ให้จำได้ข้ามหน้า)
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );
  const toggleTheme = () =>
    setTheme((t) => (t === "light" ? "dark" : "light"));

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // คำนวณ fallback สำหรับ route * เพียงครั้งเดียว
  const payload = getPayload();
  const notFoundFallback = payload?.role === "admin" ? "/admin" : "/";

  return (
    <div data-theme={theme} className="min-h-screen">
      <Navbar onToggleTheme={toggleTheme} />

      <Routes>
        {/* Login: เฉพาะคนที่ยังไม่ล็อกอิน */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        {/* โซนลูกค้า */}
        <Route
          path="/"
          element={
            <RequireAuth>
              <RequireRole role="customer">
                <Catalog />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <RequireRole role="customer">
                <Checkout />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/orders"
          element={
            <RequireAuth>
              <RequireRole role="customer">
                <Orders />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/order-success"
          element={
            <RequireAuth>
              <RequireRole role="customer">
                <OrderSuccess />
              </RequireRole>
            </RequireAuth>
          }
        />

        {/* โซนผู้ดูแลระบบ: ใช้ AdminLayout + nested routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <RequireRole role="admin">
                <AdminLayout />
              </RequireRole>
            </RequireAuth>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="orders" element={<OrdersPage />} />
        </Route>

        {/* Not found → กลับบ้านตาม role ผู้ใช้ (ถ้ามี) หรือหน้า / */}
        <Route path="*" element={<Navigate to={notFoundFallback} replace />} />
      </Routes>
    </div>
  );
}
