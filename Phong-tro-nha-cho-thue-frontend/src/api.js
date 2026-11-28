const API_BASE = "http://localhost:3000/api/v1";

export function getToken() {
  return localStorage.getItem("rental_access_token");
}

export function saveToken(token) {
  localStorage.setItem("rental_access_token", token);
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || "Không thể kết nối máy chủ");
  }
  return body.data;
}

export function register(fullName, email, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ full_name: fullName, email, password }),
  });
}

export function login(email, password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
