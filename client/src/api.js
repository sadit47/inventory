const BASE =
  import.meta.env.VITE_API_BASE?.replace(/\/+$/, "") || ""; // เช่น "http://localhost:5000"

function withBase(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return `${BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function imageUrl(path) {
  if (!path) return "";
  return withBase(path);
}

function authHeaders(extra = {}) {
  const t = localStorage.getItem("token");
  return t ? { ...extra, Authorization: `Bearer ${t}` } : extra;
}

async function handle(res) {
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const msg = data?.error || data?.message || `${res.status} ${res.statusText}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  async get(url) {
    const r = await fetch(withBase(url), {
      headers: authHeaders(),
    });
    return handle(r);
  },

  async post(url, body) {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const headers = isFormData
      ? authHeaders()
      : authHeaders({ "Content-Type": "application/json" });

    const r = await fetch(withBase(url), {
      method: "POST",
      headers,
      body: isFormData ? body : JSON.stringify(body ?? {}),
    });
    return handle(r);
  },

  async put(url, body) {
    const r = await fetch(withBase(url), {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(body ?? {}),
    });
    return handle(r);
  },

  async del(url) {
    const r = await fetch(withBase(url), {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handle(r);
  },
};

// ===== Utilities =====
export function headers() {
  const t = localStorage.getItem("token");
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export function getTokenPayload() {
  const t = localStorage.getItem("token");
  if (!t) return null;
  try {
    const [, payload] = t.split(".");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}
