const API_BASE = (import.meta.env.VITE_API_BASE || '/api/v1').replace(/\/$/, '');
export const getToken = () => localStorage.getItem('rental_access_token');
export const saveToken = (token) => localStorage.setItem('rental_access_token', token);
export const clearToken = () => localStorage.removeItem('rental_access_token');
export async function apiRequest(path, options = {}) {
  const token = getToken();
  let response;
  try { response = await fetch(`${API_BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } }); }
  catch { throw new Error('Không kết nối được API. Kiểm tra Docker và địa chỉ API.'); }
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.success) {
    const error = new Error([body.message || `Lỗi máy chủ (${response.status})`, ...(body.errors || []).map(x => `${x.field}: ${x.message}`)].join(' · '));
    error.status = response.status;
    if (response.status === 401 && token && !path.startsWith('/auth/login')) { clearToken(); window.dispatchEvent(new Event('rental-session-expired')); }
    throw error;
  }
  return body.data;
}
export const send = (path, method, data) => apiRequest(path, { method, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
export const register = (full_name, email, password) => send('/auth/register', 'POST', { full_name, email, password });
export const login = (email, password) => send('/auth/login', 'POST', { email, password });
