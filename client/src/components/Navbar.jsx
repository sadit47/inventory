// src/components/Navbar.jsx
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../store/cartContext";
import CartDrawer from "./CartDrawer";

// อ่าน role จาก JWT (Base64URL-safe)
function getRoleFromToken() {
  const t = localStorage.getItem("token");
  if (!t) return null;
  try {
    const [, payload] = t.split(".");
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json)?.role ?? null;
  } catch {
    return null;
  }
}

export default function Navbar({ role, onToggleTheme, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  // --- role ปัจจุบัน (prop มาก่อน, ไม่มีก็อ่านจาก token, ค่าเริ่มต้น customer)
  const currentRole = role || getRoleFromToken() || "customer";
  const isAdmin = currentRole === "admin";

  // hooks ทั้งหมดต้องถูกเรียกเสมอ
  const { items = [], count } = useCart();
  const itemsCount =
    typeof count === "number"
      ? count
      : items.reduce((s, x) => s + (x.qty || 0), 0) || items.length;

  const [open, setOpen] = useState(false);

  // เปิดตะกร้าอัตโนมัติเมื่อโดนส่ง state {openCart:true} (สำหรับลูกค้าเท่านั้น)
  useEffect(() => {
    if (isAdmin) return; // แอดมินไม่มีตะกร้า
    if (location.state?.openCart) {
      setOpen(true);
      navigate(".", { replace: true, state: {} }); // ล้าง state ไม่ให้เปิดซ้ำ
    }
  }, [isAdmin, location.state, navigate]);

  // ซ่อน Navbar ในหน้า /login
  if (pathname === "/login") return null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout?.();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-lg">
        <div className="bg-gradient-to-r from-sky-500 via-sky-600 to-indigo-600">
          <div className="container mx-auto px-3">
            <div className="flex items-center justify-between gap-3 py-3">
              {/* โลโก้ */}
              <button
                type="button"
                className="btn btn-ghost no-animation text-white text-xl font-bold tracking-wide hover:bg-white/10"
                onClick={() => navigate(isAdmin ? "/admin" : "/")}
              >
                Inventory <span className="ml-1 px-2 py-0.5 rounded-full bg-white/20">App</span>
              </button>

              {/* ปุ่มด้านขวา */}
              <div className="flex items-center gap-2">
                {/* ถ้าเป็นลูกค้า => แสดงเมนูปกติ */}
                {!isAdmin && (
                  <>
                    <span className="px-3 py-1 rounded-full border border-white/25 bg-white/15 text-white/90 text-sm">
                      Role: <span className="font-semibold">{currentRole}</span>
                    </span>

                    <button
                      type="button"
                      className="btn btn-sm bg-blue-500 hover:bg-blue-600 text-white"
                      onClick={() => navigate("/orders")}
                    >
                      คำสั่งซื้อของฉัน
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-500 shadow-md hover:shadow-lg transition"
                      onClick={() => setOpen(true)}
                      aria-label="เปิดตะกร้าสินค้า"
                    >
                      🛒 ตะกร้า
                      <span className="ml-2 badge bg-white text-emerald-700 border-white">
                        {itemsCount}
                      </span>
                    </button>
                  </>
                )}

                {/* แอดมิน => แสดงเฉพาะปุ่มออกจากระบบเท่านั้น */}
                <button
                  type="button"
                  className="btn btn-sm bg-rose-500 hover:bg-rose-600 text-white border-rose-500 shadow-md hover:shadow-lg transition"
                  onClick={handleLogout}
                  aria-label="ออกจากระบบ"
                >
                  ออกจากระบบ
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="h-[3px] bg-gradient-to-r from-sky-300/60 via-cyan-300/60 to-indigo-300/60" />
      </header>

      {/* Drawer ตะกร้า (เฉพาะลูกค้า) */}
      {!isAdmin && <CartDrawer open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
