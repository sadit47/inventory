// src/pages/Checkout.jsx
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../store/cartContext";

export default function Checkout() {
  const nav = useNavigate();
  const { items, total, clear } = useCart();

  const submit = async () => {
    if (!items.length) return;
    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.id,
          qty: i.qty,
          price: i.price,
        })),
      };
      const res = await api.post("/api/orders", payload);
      clear();
      nav(`/order-success?id=${res.order_id}`);
    } catch (e) {
      alert("สั่งซื้อไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-sky-50 to-white flex flex-col items-center py-8">

      {/* หัวข้อ */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-extrabold">ชำระเงิน</h1>
        <p className="text-base-content/70">ตรวจสอบรายการให้ครบถ้วน</p>
      </div>

      {/* การ์ด */}
      <div className="card bg-base-100 shadow-sm border w-full max-w-md">
        <div className="card-body">
          <h2 className="card-title text-lg">สรุปรายการ</h2>

          <div className="divide-y">
            {items.length === 0 ? (
              <div className="py-8 text-center text-base-content/60">
                ไม่มีสินค้าในตะกร้า
              </div>
            ) : (
              items.map((i) => (
                <div key={i.id} className="py-3 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{i.name}</div>
                    <div className="text-sm text-base-content/70">
                      {i.qty} × ฿ {Number(i.price).toLocaleString()}
                    </div>
                  </div>
                  <div className="font-semibold">
                    ฿ {(i.price * i.qty).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* รวมเงิน */}
          <div className="mt-3 border-t pt-3 flex justify-between text-lg font-bold">
            <span>ยอดรวม</span>
            <span>฿ {total.toLocaleString()}</span>
          </div>

          {/* ปุ่มกลับไปตะกร้า */}
          <button
            type="button"
            className="px-4 py-2 mt-4 rounded-lg text-base font-medium bg-yellow-400 hover:bg-yellow-500 text-black shadow-md transition mx-auto block"
            onClick={() => nav("/", { state: { openCart: true } })}
          >
            กลับไปตะกร้าสินค้า
          </button>

          {/* ปุ่มยืนยันสั่งซื้อ */}
          <button
            className={`w-full mt-3 py-3 rounded-lg text-lg font-bold transition
              ${items.length
                ? "bg-green-500 hover:bg-green-600 text-black shadow-lg"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            disabled={!items.length}
            onClick={submit}
          >
            ยืนยันสั่งซื้อ
          </button>
        </div>
      </div>
    </div>
  );
}
