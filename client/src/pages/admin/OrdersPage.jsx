import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../apiAdmin";

const STATUSES = ["pending", "paid", "shipped", "completed", "cancelled"];

function formatMoney(n) {
  const num = Number(n || 0);
  return `฿ ${num.toLocaleString()}`;
}
function formatDate(s) {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return "-";
  }
}

export default function OrdersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // id ที่กำลังอัปเดตสถานะ
  const [error, setError] = useState("");

  async function load() {
    try {
      setLoading(true);
      setError("");
      const list = await adminApi.listOrders(); // [{id,email,total,created_at,status}, ...]
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "โหลดรายการคำสั่งซื้อไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => {
    const g = Object.fromEntries(STATUSES.map((s) => [s, []]));
    for (const o of rows) {
      if (g[o.status]) g[o.status].push(o);
      else (g["pending"] || (g["pending"] = [])).push(o);
    }
    return g;
  }, [rows]);

  async function changeStatus(id, next) {
    const prev = rows.find((r) => r.id === id)?.status;
    if (!prev || prev === next) return;

    setSaving(id);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: next } : r)));
    try {
      await adminApi.updateOrderStatus(id, next); // PUT /api/admin/orders/:id/status
    } catch (e) {
      alert(e?.message || "อัปเดตสถานะไม่สำเร็จ");
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: prev } : r)));
    } finally {
      setSaving(null);
    }
  }

  async function removeOrder(id) {
    if (!confirm(`ยืนยันลบออเดอร์ #${id} ?`)) return;
    try {
      await adminApi.deleteOrder(id); // DELETE /api/admin/orders/:id
      // ลบออกจาก state ทันที (ไม่ต้องโหลดใหม่ก็ได้)
      setRows((rs) => rs.filter((r) => r.id !== id));
    } catch (e) {
      alert(e?.message || "ลบออเดอร์ไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-5">
      {/* หัวข้อ + ปุ่มรีเฟรช */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">🧾 จัดการคำสั่งซื้อ</h1>
        <div className="flex items-center gap-2">
          {error ? (
            <div className="alert alert-error py-2 px-3 text-sm">{error}</div>
          ) : null}
          <button
            onClick={load}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded px-4 py-2 text-white font-semibold transition
              ${loading ? "bg-sky-300 cursor-not-allowed" : "bg-sky-500 hover:bg-sky-600"}`}
            aria-label="รีเฟรชรายการ"
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                กำลังโหลด...
              </>
            ) : (
              "รีเฟรช"
            )}
          </button>
        </div>
      </div>

      {/* สรุปจำนวนแต่ละสถานะ */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {STATUSES.map((s) => (
          <div key={s} className="card bg-base-100 shadow-sm border">
            <div className="card-body p-4">
              <div className="text-sm opacity-70 capitalize">{s}</div>
              <div className="text-2xl font-extrabold">
                {grouped[s]?.length ?? 0}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ตารางแยกตามสถานะ */}
      {STATUSES.map((s) => {
        const list = grouped[s] || [];
        return (
          <section key={s} className="card bg-base-100 shadow border">
            <div className="card-body">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-semibold capitalize">
                  {s} ({list.length})
                </h2>
              </div>

              {loading ? (
                <div className="py-10 text-center">
                  <span className="loading loading-spinner loading-lg text-primary" />
                </div>
              ) : list.length === 0 ? (
                <div className="py-8 text-center text-base-content/60">
                  ไม่มีออร์เดอร์สถานะนี้
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 text-base">
                    <thead className="bg-gray-100">
                      <tr className="divide-x divide-gray-200">
                        <th className="w-12 text-center px-2 py-3">#</th>
                        <th className="w-28 text-center px-2 py-3">Order ID</th>
                        <th className="px-3 py-3">ลูกค้า (อีเมล)</th>
                        <th className="w-56 px-3 py-3">วันที่</th>
                        <th className="w-40 text-right px-3 py-3">ยอดรวม</th>
                        <th className="w-64 text-center px-3 py-3">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {list.map((o, i) => (
                        <tr key={o.id} className={i % 2 ? "bg-white" : "bg-gray-50"}>
                          <td className="text-center px-2 py-2">{i + 1}</td>
                          <td className="text-center font-semibold px-2 py-2">
                            {o.id}
                          </td>
                          <td className="text-center px-3 py-2">{o.email || "-"}</td>
                          <td className="text-center px-3 py-2">{formatDate(o.created_at)}</td>
                          <td className="text-right px-3 py-2">
                            {formatMoney(o.total ?? o.total_amount)}
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center justify-center gap-2">
                              <select
                                className="select select-sm select-bordered capitalize"
                                value={o.status}
                                onChange={(e) =>
                                  changeStatus(o.id, e.target.value)
                                }
                                disabled={saving === o.id}
                              >
                                {STATUSES.map((x) => (
                                  <option key={x} value={x} className="capitalize">
                                    {x}
                                  </option>
                                ))}
                              </select>

                              {/* ปุ่มลบออเดอร์ */}
                              <button
  onClick={() => removeOrder(o.id)}
  className="bg-red-500 hover:bg-red-600 text-white font-semibold rounded px-4 py-2 transition"
  title="ลบออเดอร์"
>
  ลบ
</button>

                              {saving === o.id && (
                                <span className="loading loading-spinner loading-sm" />
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
