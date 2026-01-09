// src/pages/admin/CategoriesPage.jsx
import { useEffect, useState } from "react";
import { adminApi } from "../../apiAdmin";

export default function CategoriesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [edit, setEdit] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const r = await adminApi.listCats();
      setRows(r);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const add = async () => {
    const n = name.trim();
    if (!n) return alert("กรุณากรอกชื่อหมวดหมู่");
    await adminApi.addCat({ name: n });
    setName("");
    load();
  };

  const startEdit = (c) => setEdit({ id: c.id, name: c.name });
  const cancelEdit = () => setEdit(null);

  const saveEdit = async () => {
    if (!edit) return;
    const n = String(edit.name || "").trim();
    if (!n) return alert("กรุณากรอกชื่อหมวดหมู่");
    await adminApi.updateCat(edit.id, { name: n });
    setEdit(null);
    load();
  };

  const del = async (c) => {
    if (typeof c.product_count === "number" && c.product_count > 0) {
      return alert("มีสินค้าอยู่ในหมวดนี้ จึงไม่สามารถลบได้");
    }
    if (!confirm(`ยืนยันลบหมวด “${c.name}” ?`)) return;
    try {
      await adminApi.delCat(c.id);
      load();
    } catch (e) {
      alert(e.message || "ลบไม่สำเร็จ");
    }
  };

  return (
    <div className="space-y-6">
      {/* หัวข้อ */}
      <div className="flex items-center gap-3">
        <div className="text-2xl">🏷️</div>
        <h1 className="text-2xl font-bold">Categories</h1>
      </div>

      {/* ฟอร์มเพิ่มหมวดหมู่ */}
      <div className="card bg-base-100 shadow">
        <div className="card-body py-5">
          <div className="grid md:grid-cols-6 gap-3">
            <input
              className="input input-bordered md:col-span-4"
              placeholder="ชื่อหมวดหมู่"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button
              onClick={add}
              className="md:col-span-2 inline-flex items-center justify-center rounded bg-blue-500 text-white text-base font-semibold px-5 py-2 hover:bg-blue-600 active:scale-[0.99] transition"
            >
              เพิ่มหมวดหมู่
            </button>
          </div>
        </div>
      </div>

      {/* ตารางหมวดหมู่ */}
      <div className="card bg-base-100 shadow">
        <div className="card-body overflow-x-auto p-5">
          {loading ? (
            <div className="py-8 text-center">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          ) : (
            <table className="table-auto w-full border border-gray-300 text-base">
              <thead className="bg-gray-200">
                <tr>
                  <th className="border px-3 py-3 w-14 text-center">#</th>
                  <th className="border px-3 py-3">ชื่อหมวดหมู่</th>
                  <th className="border px-3 py-3 text-center w-48">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c, i) => {
                  const editing = edit?.id === c.id;
                  const canDelete =
                    typeof c.can_delete === "boolean"
                      ? c.can_delete
                      : !(c.product_count > 0);

                  return (
                    <tr key={c.id} className={i % 2 ? "bg-gray-50" : "bg-white"}>
                      <td className="border px-3 py-2 text-center">{i + 1}</td>
                      <td className="border px-3 py-2">
                        {editing ? (
                          <input
                            className="input input-bordered input-sm w-full max-w-md"
                            value={edit.name}
                            onChange={(e) =>
                              setEdit((s) => ({ ...s, name: e.target.value }))
                            }
                          />
                        ) : (
                          <span>{c.name}</span>
                        )}
                      </td>
                      <td className="border px-3 py-2">
                        {editing ? (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={saveEdit}
                              className="px-4 py-2 rounded bg-yellow-400 text-black text-sm font-semibold hover:bg-yellow-500"
                            >
                              บันทึก
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="px-4 py-2 rounded bg-gray-200 text-gray-700 text-sm hover:bg-gray-300"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => startEdit(c)}
                              className="px-4 py-2 rounded bg-yellow-400 text-black text-sm font-semibold hover:bg-yellow-500"
                            >
                              แก้ไข
                            </button>
                            <button
                              onClick={() => (canDelete ? del(c) : null)}
                              title={
                                canDelete
                                  ? "ลบหมวดหมู่"
                                  : "มีสินค้าอยู่ในหมวดนี้ ลบไม่ได้"
                              }
                              className={`px-4 py-2 rounded text-white text-sm font-semibold ${
                                canDelete
                                  ? "bg-red-500 hover:bg-red-600"
                                  : "bg-red-300 cursor-not-allowed"
                              }`}
                            >
                              ลบ
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="border px-3 py-6 text-center text-gray-500"
                    >
                      ยังไม่มีหมวดหมู่
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
