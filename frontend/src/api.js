const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers }
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = result.errors?.map((item) => item.message).join(" ") || result.message;
    throw new Error(details || "Something went wrong.");
  }
  return result;
}

export const api = {
  list: (query = "", status = "") => {
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (status) params.set("status", status);
    return request(`/applications?${params.toString()}`);
  },
  stats: () => request("/applications/stats"),
  create: (data) => request("/applications", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/applications/${id}`, { method: "DELETE" })
};
