const configuredUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const BASE_URL = (import.meta.env.PROD
  ? 'https://pc-care-final-project-server.vercel.app'
  : configuredUrl
).replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw { status: response.status, data };
  }
  return data;
}

export const api = {
  repairTickets: {
    list: (params = {}) => {
      const search = new URLSearchParams();
      if (params.q) search.set('q', params.q);
      if (params.priority) search.set('priority', params.priority);
      if (params.status) search.set('status', params.status);
      const suffix = search.toString() ? `?${search}` : '';
      return request(`/api/repair-tickets${suffix}`);
    },
    get: (id) => request(`/api/repair-tickets/${id}`),
    create: (body) => request('/api/repair-tickets', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
    update: (id, body) => request(`/api/repair-tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body)
    }),
    delete: (id) => request(`/api/repair-tickets/${id}`, { method: 'DELETE' })
  },
  computers: () => request('/api/computers'),
  staff: () => request('/api/staff')
};
