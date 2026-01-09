import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
  e.preventDefault();
  setErr("");
  setLoading(true);
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || "Login failed");

    // เก็บ token
    localStorage.setItem("token", data.token);

    // อ่าน role จาก response หรือ fallback จาก payload JWT
    let role = data?.role;
    if (!role && data?.token) {
      try {
        const [, payload] = data.token.split(".");
        role = JSON.parse(atob(payload))?.role;
      } catch {}
    }

    // นำทางตาม role
    if (role === "admin") {
      nav("/admin", { replace: true });
    } else {
      nav("/", { replace: true }); // ลูกค้า
    }
  } catch (e) {
    setErr(e.message || "Server error");
    // กัน token เสียค้าง
    localStorage.removeItem("token");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center p-6 
      bg-gradient-to-b from-sky-300 via-sky-400 to-sky-500">
      <div className="w-full max-w-md">
        {/* การ์ด */}
        <form
          onSubmit={submit}
          className="bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 p-6 md:p-8"
        >
          <h1 className="text-2xl font-extrabold text-slate-800 mb-6 text-center">
            Login
          </h1>

          {/* Error */}
          {err && (
            <div className="alert alert-error mb-4 text-sm">
              <span>{err}</span>
            </div>
          )}

          {/* Email */}
          <div className="mb-4">
            <label className="block text-slate-700 font-semibold mb-2">
              Email:
            </label>
            <input
              type="email"
              placeholder="@email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="w-full rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none px-4 py-2.5 transition"
            />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label className="block text-slate-700 font-semibold mb-2">
              Password:
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none px-4 py-2.5 transition"
            />
          </div>

          {/* ปุ่ม Login สีดำ */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-lg bg-black hover:bg-gray-800 text-white font-bold py-3 shadow-md transition active:scale-[0.99] ${
              loading ? "opacity-90 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="loading loading-spinner loading-sm" />
                กำลังเข้าสู่ระบบ...
              </span>
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
