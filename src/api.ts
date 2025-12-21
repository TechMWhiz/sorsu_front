export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  // 🔎 Debug logs
  console.log("Calling:", `${API_BASE_URL}${path}`);
  console.log("Token:", token);

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    if (res.status === 401) {
      console.warn("Unauthorized. Token missing or expired.");
    }
  }

  return res;
}
export const API_BASE_URL = "http://localhost:8000";