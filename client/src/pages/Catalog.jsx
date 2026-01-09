import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import ProductCard from "../components/ProductCard";

export default function Catalog() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");

  useEffect(() => {
    api.get("/api/products").then(setData).catch(() => setData([]));
  }, []);

  const list = useMemo(() => {
    let arr = [...data];
    if (q) arr = arr.filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
    switch (sort) {
      case "price-asc":  arr.sort((a,b)=>a.price-b.price); break;
      case "price-desc": arr.sort((a,b)=>b.price-a.price); break;
      case "stock-desc": arr.sort((a,b)=>b.stock-a.stock); break;
      default:           arr.sort((a,b)=>b.id-a.id);
    }
    return arr;
  }, [data, q, sort]);

  return (
    <main className="container mx-auto px-3 py-4 md:py-6">
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
        <h1 className="text-3xl font-extrabold">สินค้า</h1>

        <div className="flex gap-2">
          <input
            className="input input-bordered w-64"
            placeholder="ค้นหาสินค้า..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          <select className="select select-bordered" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="new">มาใหม่</option>
            <option value="price-asc">ราคาต่ำ → สูง</option>
            <option value="price-desc">ราคาสูง → ต่ำ</option>
            <option value="stock-desc">สต็อกมาก → น้อย</option>
          </select>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {list.map(p => <ProductCard key={p.id} p={p} />)}
      </section>
    </main>
  );
}
