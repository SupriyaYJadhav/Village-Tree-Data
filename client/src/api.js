// Small API helper. In dev, Vite proxies /api to the Express server.
// In production set VITE_API_URL (e.g. https://yourvillage.in/api).
const BASE = import.meta.env.VITE_API_URL || "/api";

export const getAdminKey = () => localStorage.getItem("adminKey") || "";
export const setAdminKey = (k) => localStorage.setItem("adminKey", k);

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": getAdminKey(),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  list: (params = {}) => request("/trees?" + new URLSearchParams(params)),
  stats: () => request("/trees/stats"),
  get: (id) => request("/trees/" + id),
  create: (body) => request("/trees", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request("/trees/" + id, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request("/trees/" + id, { method: "DELETE" }),
};

// The URL encoded inside each QR code. Scanning opens this page on the phone.
export const treeUrl = (tree) => `${window.location.origin}/tree/${tree._id}`;
