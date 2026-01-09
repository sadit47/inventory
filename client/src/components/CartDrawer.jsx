// src/components/CartDrawer.jsx
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../store/cartContext";

export default function CartDrawer({ open, onClose, items, onCheckout }) {
  const cart = useCart?.();
  const usingContext = !items && cart;
  const list = usingContext ? cart.items : (items || []);
  const getId = (it) => it?.id ?? it?.product_id ?? it?.sku;

  const total = list.reduce(
    (sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0),
    0
  );

  useEffect(() => {
    const onEsc = (e) => e.key === "Escape" && open && onClose?.();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity z-40 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-xl z-50
                    transition-transform duration-300
                    ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
          <h2 className="text-lg font-bold">ตะกร้าสินค้า</h2>
          <button
            className="btn btn-ghost btn-sm text-gray-500 hover:text-red-500"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="p-4 overflow-y-auto h-[calc(100%-168px)] bg-white">
          {list.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <p className="text-sm">ยังไม่มีสินค้าในตะกร้า</p>
            </div>
          ) : (
            list.map((it) => {
              const id = getId(it);
              return (
                <div key={id ?? it.name} className="py-3 border-b flex items-center gap-3">
                  {/* Thumbnail */}
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 grid place-content-center">
                    {it.thumbnail || it.image_url ? (
                      <img
                        src={it.thumbnail || it.image_url}
                        alt={it.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{it.name}</p>
                    <p className="text-sm text-gray-500">
                      {it.qty} × ฿{Number(it.price).toLocaleString()}
                    </p>

                    {usingContext && (
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-xs btn-outline rounded-full"
                          onClick={() => cart.dec(id)}
                        >
                          −
                        </button>
                        <span className="text-sm min-w-[1.5rem] text-center">{it.qty}</span>
                        <button
                          type="button"
                          className="btn btn-xs btn-outline rounded-full"
                          onClick={() => cart.inc(id)}
                        >
                          +
                        </button>

                        {/* Delete button */}
                        <button
                          type="button"
                          className="btn btn-xs ml-auto bg-red-500 text-white hover:bg-red-600 border-none rounded-full px-3"
                          onClick={() => cart.remove(id)}
                        >
                          ลบ
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Subtotal */}
                  <p className="font-semibold">
                    ฿{(Number(it.price) * (Number(it.qty) || 0)).toLocaleString()}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
<div className="p-4 border-t bg-white">
  <div className="flex justify-between mb-4">
    <span className="font-medium text-gray-600">รวม</span>
    <span className="text-xl font-extrabold text-black">
      ฿{total.toLocaleString()}
    </span>
  </div>

  {/* Checkout Button */}
  <div className="flex justify-center">
    {typeof onCheckout === "function" ? (
      <button
        className={`flex justify-center items-center w-2/3 py-4 text-lg rounded-xl text-black font-semibold transition
          shadow-md hover:shadow-lg active:scale-[0.99]
          ${list.length === 0
            ? "bg-gray-300 cursor-not-allowed"
            : "bg-green-500 hover:bg-green-600"}`}
        disabled={list.length === 0}
        onClick={onCheckout}
      >
        ชำระเงิน
      </button>
    ) : (
      <Link
        to="/checkout"
        className={`flex justify-center items-center w-2/3 btn-lg text-lg rounded-xl text-black
          shadow-md hover:shadow-lg active:scale-[0.99]
          ${list.length === 0 ? "btn-disabled" : "bg-green-500 hover:bg-green-600"}`}
        onClick={onClose}
      >
        ชำระเงิน
      </Link>
    )}
  </div>
</div>
      </aside>
    </>
  );
}
