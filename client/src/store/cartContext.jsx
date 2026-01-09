// src/store/cartContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

// helper: รองรับทั้ง id และ product_id
const getId = (item) => item?.id ?? item?.product_id;

export function CartProvider({ children }) {
  // โหลดจาก localStorage (ถ้ามี)
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem("cart");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // sync ลง localStorage เมื่อ items เปลี่ยน
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  // เพิ่มสินค้าลงตะกร้า (ถ้ามีอยู่แล้ว เพิ่ม qty)
  const add = (p) => {
    const pid = getId(p);
    if (pid == null) return; // ไม่มี id ไม่เพิ่ม

    setItems((prev) => {
      const found = prev.find((x) => getId(x) === pid);
      if (found) {
        return prev.map((x) =>
          getId(x) === pid ? { ...x, qty: (x.qty || 0) + 1 } : x
        );
      }
      // บังคับมี id และ qty เริ่มต้น
      const normalized = {
        ...p,
        id: p.id ?? p.product_id, // เผื่อ UI อื่น ๆ อ้างอิง id
        qty: 1,
        price: Number(p.price) || 0,
      };
      return [...prev, normalized];
    });
  };

  // เพิ่มจำนวน (ใช้กับปุ่ม +)
  const inc = (id) => {
    setItems((prev) =>
      prev.map((x) =>
        getId(x) === id ? { ...x, qty: (x.qty || 0) + 1 } : x
      )
    );
  };

  // ลดจำนวน (qty ถึง 1 แล้วลบออก)
  const dec = (id) => {
    setItems((prev) =>
      prev
        .map((x) =>
          getId(x) === id ? { ...x, qty: Math.max((x.qty || 0) - 1, 0) } : x
        )
        .filter((x) => (x.qty || 0) > 0)
    );
  };

  // ตั้งจำนวนตรง ๆ
  const setQty = (id, qty) => {
    const q = Math.max(Number(qty) || 0, 0);
    setItems((prev) =>
      prev
        .map((x) => (getId(x) === id ? { ...x, qty: q } : x))
        .filter((x) => (x.qty || 0) > 0)
    );
  };

  // ลบรายการ
  const remove = (id) => {
    setItems((prev) => prev.filter((x) => getId(x) !== id));
  };

  const clear = () => setItems([]);

  const total = useMemo(
    () => items.reduce((s, x) => s + (Number(x.price) || 0) * (x.qty || 0), 0),
    [items]
  );

  const count = useMemo(
    () => items.reduce((s, x) => s + (x.qty || 0), 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, add, inc, dec, setQty, remove, clear, total, count }),
    [items, total, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return ctx;
}
