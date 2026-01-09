// src/pages/admin/AdminDashboard.jsx
import { useEffect, useState, useMemo } from "react";
import { adminApi } from "../../apiAdmin";
import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#64748b", "#ef4444"];

function money(n) {
  return `฿ ${Number(n || 0).toLocaleString()}`;
}
function shortDate(s) {
  try {
    const d = new Date(s);
    return d.toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit" });
  } catch {
    return "-";
  }
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.metrics();
        setData(res);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartDaily = useMemo(() => {
    if (!data?.daily) return [];
    // ให้แกน X สั้นอ่านง่าย
    return data.daily.map((x) => ({
      dateLabel: shortDate(x.d),
      total: Number(x.total || 0),
    }));
  }, [data]);

  const chartStatus = useMemo(() => {
    if (!data?.byStatus) return [];
    return data.byStatus.map((x) => ({
      name: x.status,
      value: Number(x.cnt || 0),
    }));
  }, [data]);

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (!data) return <div className="text-center text-error py-10">Load metrics failed</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">📊 Dashboard</h1>

      {/* Summary cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="text-sm opacity-70">ยอดขายสะสม</div>
            <div className="text-2xl font-extrabold">{money(data.totalRevenue)}</div>
          </div>
        </div>
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="text-sm opacity-70">จำนวนออร์เดอร์</div>
            <div className="text-2xl font-extrabold">{data.orderCount}</div>
          </div>
        </div>
        <div className="card bg-base-100 shadow">
          <div className="card-body">
            <div className="text-sm opacity-70">สถานะล่าสุด</div>
            <div className="flex flex-wrap gap-2">
              {data.byStatus.map((s) => (
                <div key={s.status} className="badge badge-outline capitalize">
                  {s.status}: {s.cnt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* ยอดขาย 7 วันล่าสุด (Bar) */}
        <div className="card bg-base-100 shadow lg:col-span-3">
          <div className="card-body">
            <div className="text-sm opacity-70 mb-2">ยอดขาย 7 วันล่าสุด</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDaily} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dateLabel" />
                  <YAxis
                    tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
                  />
                  <Tooltip
                    formatter={(v) => money(v)}
                    labelFormatter={(l) => `วันที่ ${l}`}
                  />
                  <Bar dataKey="total" name="ยอดขาย" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* สัดส่วนสถานะออร์เดอร์ (Pie) */}
        <div className="card bg-base-100 shadow lg:col-span-2">
          <div className="card-body">
            <div className="text-sm opacity-70 mb-2">สัดส่วนสถานะออร์เดอร์</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    label={(d) => `${d.name} (${d.value})`}
                  >
                    {chartStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ตาราง (ถ้ายังอยากเก็บไว้ดูตัวเลขละเอียดเพิ่มเติมให้คอมเมนต์ออกได้) */}
      {/* 
      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <div className="text-sm opacity-70 mb-2">ยอดขาย 7 วัน (ตาราง)</div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>วันที่</th><th>ยอดขาย</th></tr></thead>
              <tbody>
                {data.daily.map((d) => (
                  <tr key={d.d}>
                    <td>{new Date(d.d).toLocaleDateString()}</td>
                    <td>{money(d.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      */}
    </div>
  );
}