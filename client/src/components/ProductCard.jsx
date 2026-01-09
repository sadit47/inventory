import { useCart } from "../store/cartContext";

export default function ProductCard({ p }) {
  const { add } = useCart();

  return (
    <div className="card bg-base-100 border shadow-sm hover:shadow-md transition rounded-xl overflow-hidden">
      {/* ส่วนรูป */}
      <figure className="bg-base-200/60 aspect-[4/3] flex items-center justify-center">
  {p.thumbnail ? (
    <img
      src={p.thumbnail}       // << API ส่ง URL เต็มมาแล้ว เช่น http://localhost:5000/uploads/products/headset.jpg
      alt={p.name}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  ) : (
    <span className="text-6xl">🛍️</span>
  )}
</figure>

      {/* ส่วนเนื้อหา */}
      <div className="card-body gap-2 items-center text-center">
        {/* ชื่อสินค้า */}
        <h3 className="card-title leading-snug text-center">{p.name}</h3>

        {/* รายละเอียดสินค้า */}
        <p className="text-sm text-base-content/70 line-clamp-2">{p.description || "-"}</p>

        {/* ราคาและสต็อก */}
              <div className="flex items-center justify-between w-full mt-1 px-3">
                  <div className="text-lg font-semibold">฿ {Number(p.price).toLocaleString()}</div>
                  <div className={`badge ${p.stock > 0 ? "badge-success" : "badge-error"}`}>
                      สต็อก: {p.stock}
                  </div>
              </div>

        {/* ปุ่มเพิ่มลงตะกร้า */}
        <button
          className="w-full mt-3 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95"
          disabled={p.stock <= 0}
          onClick={() => add(p)}
        >
          🛒 เพิ่มลงตะกร้า
        </button>
      </div>
    </div>
  );
}
