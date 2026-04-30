const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export function getToken() {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (!token) localStorage.removeItem("token");
    else localStorage.setItem("token", token);
  } catch {
    // ignore
  }
}

export async function apiFetch(path, { method, body, headers, auth } = {}) {
  const token = auth === false ? null : getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method: method || "GET",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : null),
      ...(token ? { Authorization: `Bearer ${token}` } : null),
      ...(headers || null),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let details = null;
    try {
      details = await res.json();
    } catch {
      // ignore
    }
    const err = new Error(details?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = details;
    throw err;
  }

  if (res.status === 204) return null;
  return await res.json();
}

