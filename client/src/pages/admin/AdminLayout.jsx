import { NavLink, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Sidebar */}
      <aside className="w-64 bg-base-100 border-r shadow-md">
        <div className="p-4 text-2xl font-bold border-b">Admin</div>
        <nav className="flex flex-col gap-2 p-4">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                isActive ? "bg-sky-500 text-white font-semibold" : "hover:bg-sky-100"
              }`
            }
          >
            📊 Dashboard
          </NavLink>

          <NavLink
            to="/admin/products"
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                isActive ? "bg-sky-500 text-white font-semibold" : "hover:bg-sky-100"
              }`
            }
          >
            📦 Products
          </NavLink>

          <NavLink
            to="/admin/categories"
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                isActive ? "bg-sky-500 text-white font-semibold" : "hover:bg-sky-100"
              }`
            }
          >
            🏷️ Categories
          </NavLink>

          <NavLink
            to="/admin/orders"
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                isActive ? "bg-sky-500 text-white font-semibold" : "hover:bg-sky-100"
              }`
            }
          >
            🧾 Orders
          </NavLink>

          <button
            className="mt-6 px-4 py-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition"
            onClick={() => nav("/")}
          >
            ← กลับหน้าร้าน
          </button>
        </nav>
      </aside>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}