/** Fetch wrapper: attaches the JWT and turns API failures into Errors. */
export async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` } });
  const data = await res.json().catch(() => ({ message: 'Cannot reach the server' }));
  if (res.status === 401 && !path.startsWith('/auth')) { localStorage.removeItem('token'); location.assign('/login'); }
  if (!res.ok) throw new Error(data.message);
  return data;
}
