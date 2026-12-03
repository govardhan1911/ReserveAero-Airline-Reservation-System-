const KEY = 'nimbusair.session';

export const session = {
  get() {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  },
  set(user) { sessionStorage.setItem(KEY, JSON.stringify(user)); },
  clear() { sessionStorage.removeItem(KEY); },
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  const user = session.get();
  if (body) headers['Content-Type'] = 'application/json';
  if (auth && user) headers.Authorization = `Bearer ${user.token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  if (response.status === 401 && auth && user) {
    window.dispatchEvent(new Event('session-expired'));
    throw new Error('Your session expired. Please log in again.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`);
  return data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body, auth: false }),
  register: (body) => request('/auth/register', { method: 'POST', body, auth: false }),
  cities: () => request('/flights/cities', { auth: false }),
  search: (q) => request(`/flights/search?${new URLSearchParams(q)}`, { auth: false }),
  seats: (id) => request(`/flights/${id}/seats`, { auth: false }),
  book: (body) => request('/bookings', { method: 'POST', body }),
  myBookings: () => request('/bookings/mine'),
  cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
  adminFlights: () => request('/admin/flights'),
  adminBookings: () => request('/admin/bookings'),
  saveFlight: (id, body) =>
    request(id ? `/admin/flights/${id}` : '/admin/flights', { method: id ? 'PUT' : 'POST', body }),
  deleteFlight: (id) => request(`/admin/flights/${id}`, { method: 'DELETE' }),
};
