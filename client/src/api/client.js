const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  teamMembers: {
    list: () => request('/team-members'),
    create: (data) => request('/team-members', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) =>
      request(`/team-members/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/team-members/${id}`, { method: 'DELETE' }),
  },
  backlogItems: {
    list: () => request('/backlog-items'),
    create: (data) => request('/backlog-items', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) =>
      request(`/backlog-items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/backlog-items/${id}`, { method: 'DELETE' }),
  },
};
