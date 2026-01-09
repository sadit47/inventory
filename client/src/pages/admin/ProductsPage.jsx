import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../apiAdmin";

export default function ProductsPage() {
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);

  // ฟอร์มเพิ่มสินค้าใหม่
  const emptyForm = {
    name: "",
    category_id: "",
    price: "",
    stock: "",
    is_active: true,
    description: "",
  };
  const [form, setForm] = useState(emptyForm);

  // ฟอร์มแก้ไข (แยก state)
  const [edit, setEdit] = useState(null); // ถ้าเป็น null แปลว่าไม่อยู่ในโหมดแก้ไข

  // โหลดข้อมูล
  async function load() {
    const [p, c] = await Promise.all([
      adminApi.listProducts(),
      adminApi.listCats(),
    ]);
    setRows(p);
    setCats(c);
  }
  useEffect(() => {
    load();
  }, []);

  // ===== ช่วยแปลงค่า =====
  const toNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  // ===== เพิ่มสินค้า =====
  const onChangeNew = (e) =>
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const saveNew = async () => {
    const body = {
      name: form.name?.trim(),
      category_id: form.category_id || null,
      price: toNumber(form.price),
      stock: toNumber(form.stock),
      is_active: !!form.is_active,
      description: form.description || "",
    };
    if (!body.name) return alert("กรอกชื่อสินค้าก่อนครับ");
    await adminApi.addProduct(body);
    setForm(emptyForm);
    load();
  };

  // ===== เข้าโหมดแก้ไขสินค้า =====
  const openEdit = (p) =>
    setEdit({
      id: p.id,
      name: p.name,
      category_id: p.category_id || "",
      price: p.price,
      stock: p.stock,
      is_active: !!p.is_active,
      description: p.description || "",
    });

  const cancelEdit = () => setEdit(null);

  const changeEdit = (e) =>
    setEdit((s) => (s ? { ...s, [e.target.name]: e.target.value } : s));

  const toggleEditActive = (checked) =>
    setEdit((s) => (s ? { ...s, is_active: !!checked } : s));

  const saveEdit = async () => {
    if (!edit) return;
    const body = {
      name: String(edit.name || "").trim() || undefined,
      category_id: edit.category_id || null,
      price: toNumber(edit.price),
      stock: toNumber(edit.stock),
      is_active: edit.is_active ? 1 : 0,
      description: edit.description || "",
    };
    await adminApi.updateProduct(edit.id, body);
    setEdit(null);
    load();
  };

  // ===== ลบสินค้า (จริง ๆ คือ deactivate ฝั่ง server) =====
  const del = async (p) => {
    if (!p.can_delete) {
      return alert(
        "สินค้านี้มีคำสั่งซื้ออ้างอิงอยู่ ลบจริงไม่ได้\n(ถ้าต้องการซ่อน ให้ปิดการแสดง is_active แทน)"
      );
    }
    if (!confirm(`ยืนยันลบ “${p.name}” ?`)) return;
    await adminApi.delProduct(p.id);
    load();
  };

  // ====== UI ======
  return (
    <div className="space-y-6">
      {/* หัวข้อ */}
      <div className="flex items-center gap-3">
        <div className="text-3xl">📦</div>
        <h1 className="text-2xl font-bold">Products</h1>
      </div>

      {/* ฟอร์มเพิ่มสินค้า */}
      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <div className="grid md:grid-cols-6 gap-3">
            <input
              className="input input-bordered"
              name="name"
              placeholder="ชื่อสินค้า"
              value={form.name}
              onChange={onChangeNew}
            />
            <select
              className="select select-bordered"
              name="category_id"
              value={form.category_id}
              onChange={onChangeNew}
            >
              <option value="">เลือกหมวดหมู่</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="input input-bordered"
              name="price"
              placeholder="ราคา"
              value={form.price}
              onChange={onChangeNew}
            />
            <input
              className="input input-bordered"
              name="stock"
              placeholder="สต็อก"
              value={form.stock}
              onChange={onChangeNew}
            />
            <select
              className="select select-bordered"
              name="is_active"
              value={String(form.is_active)}
              onChange={(e) =>
                setForm((s) => ({ ...s, is_active: e.target.value === "true" }))
              }
            >
              <option value="true">แสดง</option>
              <option value="false">ซ่อน</option>
            </select>

            <button
  className="px-3 py-1 rounded bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition"
  onClick={saveNew}
>
  เพิ่มสินค้า
</button>

            <textarea
              className="textarea textarea-bordered md:col-span-6"
              name="description"
              placeholder="รายละเอียด"
              value={form.description}
              onChange={onChangeNew}
            />
          </div>
        </div>
      </div>

      {/* ตารางสินค้า */}
      <div className="card bg-base-100 shadow">
        <div className="card-body overflow-x-auto">
          <table className="table-auto w-full border border-gray-300">
            <thead className="bg-gray-200">
              <tr>
                <th className="border px-3 py-2">#</th>
                <th className="border px-3 py-2">ชื่อ</th>
                <th className="border px-3 py-2">หมวด</th>
                <th className="border px-3 py-2 text-right">ราคา</th>
                <th className="border px-3 py-2 text-right">สต็อก</th>
                <th className="border px-3 py-2 text-center">สถานะ</th>
                <th className="border px-3 py-2 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <tr
                  key={p.id}
                  className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="border px-3 py-2">{i + 1}</td>
                  <td className="border px-3 py-2">{p.name}</td>
                  <td className="border px-3 py-2">{p.category_name}</td>
                  <td className="border px-3 py-2 text-right">
                    ฿ {Number(p.price).toLocaleString()}
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {Number(p.stock).toLocaleString()}
                  </td>
                  <td className="border px-3 py-2 text-center">
                    {p.is_active ? (
                      <span className="badge badge-success">แสดง</span>
                    ) : (
                      <span className="badge">ซ่อน</span>
                    )}
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <div className="inline-flex gap-2">
                      <button
                        className="px-3 py-1 rounded bg-yellow-400 text-black hover:bg-yellow-500"
                        onClick={() => openEdit(p)}
                      >
                        แก้ไข
                      </button>
                      <button
                        className={`px-3 py-1 rounded ${
                          p.can_delete
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-red-300 text-white cursor-not-allowed"
                        }`}
                        onClick={() => (p.can_delete ? del(p) : null)}
                        title={
                          p.can_delete
                            ? "ลบสินค้า"
                            : "มีรายการสั่งซื้ออ้างอิง ลบจริงไม่ได้"
                        }
                      >
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    className="border px-3 py-6 text-center text-gray-500"
                    colSpan={7}
                  >
                    ยังไม่มีสินค้า
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* โซนแก้ไขสินค้า */}
      {edit && (
        <div className="card bg-base-100 shadow ring-1 ring-base-200">
          <div className="card-body grid md:grid-cols-6 gap-3">
            <h2 className="md:col-span-6 text-lg font-bold">แก้ไขสินค้า</h2>

            <input
              className="input input-bordered"
              name="name"
              placeholder="ชื่อสินค้า"
              value={edit.name}
              onChange={changeEdit}
            />
            <select
              className="select select-bordered"
              name="category_id"
              value={edit.category_id || ""}
              onChange={changeEdit}
            >
              <option value="">เลือกหมวดหมู่</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="input input-bordered"
              name="price"
              placeholder="ราคา"
              value={edit.price}
              onChange={changeEdit}
            />
            <input
              className="input input-bordered"
              name="stock"
              placeholder="สต็อก"
              value={edit.stock}
              onChange={changeEdit}
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="toggle"
                checked={!!edit.is_active}
                onChange={(e) => toggleEditActive(e.target.checked)}
              />
              <span>แสดงสินค้า</span>
            </label>

            <textarea
              className="textarea textarea-bordered md:col-span-6"
              name="description"
              placeholder="รายละเอียด"
              value={edit.description}
              onChange={changeEdit}
            />

            <div className="md:col-span-6 flex gap-3 justify-end">
              <button className="btn btn-ghost" onClick={cancelEdit}>
                ยกเลิก
              </button>
              <button
                className="btn bg-yellow-400 text-black hover:bg-yellow-500"
                onClick={saveEdit}
              >
                บันทึกการแก้ไข
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
