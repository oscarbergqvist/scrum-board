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
  milestones: {
    list: () => request('/milestones'),
    create: (data) => request('/milestones', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) =>
      request(`/milestones/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/milestones/${id}`, { method: 'DELETE' }),
  },
  tags: {
    list: () => request('/tags'),
    create: (data) => request('/tags', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id) => request(`/tags/${id}`, { method: 'DELETE' }),
  },
};
