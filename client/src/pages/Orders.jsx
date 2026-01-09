// src/pages/Orders.jsx
import { useEffect, useState } from "react";
import { api } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/orders"); // { orders: [...] }
        setOrders(res.orders || []);
      } catch (err) {
        console.error("Error loading orders:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fmtDate = (d) =>
    new Date(d).toLocaleString("th-TH", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  const fmtMoney = (n) =>
    `฿ ${Number(n ?? 0).toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-60">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* หัวข้อกลาง + ไอคอน */}
      <div className="flex items-center justify-center mb-6">
        <span className="text-3xl mr-3">📋</span>
        <h1 className="text-3xl font-extrabold tracking-wide">
          รายการคำสั่งซื้อ
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center text-base-content/60">
          ยังไม่มีคำสั่งซื้อ
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl shadow-sm border border-gray-300 bg-white">
          <table className="table w-full">
            {/* หัวตาราง */}
            <thead className="bg-gray-100/70">
              <tr>
                <th className="border border-gray-300 text-center w-16">#</th>
                <th className="border border-gray-300">รหัสคำสั่งซื้อ</th>
                <th className="border border-gray-300">วันที่</th>
                <th className="border border-gray-300 text-right">ยอดรวม</th>
                <th className="border border-gray-300 text-center">สถานะ</th>
              </tr>
            </thead>

            {/* ตัวตาราง */}
            <tbody>
              {orders.map((o, idx) => (
                <tr
                  key={o.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {/* ลำดับ */}
                  <td className="border border-gray-300 text-center w-12">
                    {idx + 1}
                  </td>

                  {/* รหัสคำสั่งซื้อ */}
                  <td className="border border-gray-300 text-center w-20">
                    {o.id}
                  </td>

                  {/* วันที่ */}
                  <td className="border border-gray-300 text-center w-32">
                    {fmtDate(o.created_at)}
                  </td>

                  {/* ยอดรวม */}
                  <td className="border border-gray-300 text-right w-24">
                    {fmtMoney(o.total)}
                  </td>

                  {/* สถานะ */}
                  <td className="border border-gray-300 text-center w-24">
                    <span
                      className={
                        "badge " +
                        (o.status === "completed"
                          ? "badge-success"
                          : o.status === "pending"
                            ? "badge-warning"
                            : "badge-error")
                      }
                    >
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
