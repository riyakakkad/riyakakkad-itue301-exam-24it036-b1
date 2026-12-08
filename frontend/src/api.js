const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export async function api(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error([].concat(data.message).join(', ')), { status: res.status });
  return data;
}
