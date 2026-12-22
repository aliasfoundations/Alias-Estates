const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');
const TOKEN_KEY = 'alias_auth_token';
const USER_KEY = 'alias_auth_user';

// Pre-warm Render backend immediately on app load to reduce cold-start delay
if (API_BASE && typeof window !== 'undefined') {
  fetch(`${API_BASE}/api/health`).catch(() => {});
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getCachedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    // ignore storage errors
  }
}

export function createCrmEventSource() {
  const token = getAuthToken();
  const qs = token ? `?token=${encodeURIComponent(token)}` : '';
  return new EventSource(`${API_BASE}/api/crm/stream${qs}`, { withCredentials: true });
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API server is not reachable. Check your API URL.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    me: () => request('/api/auth/me'),
    login: async (payload) => {
      const data = await request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
      if (data.token) setAuthToken(data.token);
      if (data.realtor) setCachedUser(data.realtor);
      return data;
    },
    register: async (payload) => {
      const data = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
      if (data.token) setAuthToken(data.token);
      if (data.realtor) setCachedUser(data.realtor);
      return data;
    },
    logout: async () => {
      try {
        return await request('/api/auth/logout', { method: 'POST' });
      } finally {
        setAuthToken('');
        setCachedUser(null);
      }
    },
    updateMe: (payload) => request('/api/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
    forgotPassword: (email) =>
      request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (payload) =>
      request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  },
  leads: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '' && v !== 'All') {
          qs.set(k, String(v));
        }
      });
      const query = qs.toString();
      return request(`/api/leads${query ? `?${query}` : ''}`);
    },
    get: (id) => request(`/api/leads/${id}`),
    create: (payload) => request('/api/leads', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request(`/api/leads/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/leads/${id}`, { method: 'DELETE' }),
    addActivity: (id, payload) =>
      request(`/api/leads/${id}/activities`, { method: 'POST', body: JSON.stringify(payload) }),
    importBatch: (leads) =>
      request('/api/leads/import', { method: 'POST', body: JSON.stringify({ leads }) }),
  },
  webhooks: {
    testLead: (apiKey, payload) =>
      request('/api/webhooks/leads', {
        method: 'POST',
        headers: { 'x-api-key': apiKey },
        body: JSON.stringify(payload),
      }),
  },
  crm: {
    overview: () => request('/api/crm/overview'),
    approveAllCalendar: () => request('/api/crm/calendar/approve-all', { method: 'POST' }),
    updateCalendarStatus: (id, status) =>
      request(`/api/crm/calendar/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    createContentRequest: (payload) =>
      request('/api/crm/content', { method: 'POST', body: JSON.stringify(payload) }),
    updateContentStatus: (id, status) =>
      request(`/api/crm/content/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    updateDocumentStatus: (id, status) =>
      request(`/api/crm/documents/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    sendMessage: (body) =>
      request('/api/crm/messages', { method: 'POST', body: JSON.stringify({ body }) }),
    markMessagesRead: () => request('/api/crm/messages/mark-read', { method: 'POST' }),
  },
  admin: {
    listClients: () => request('/api/crm/admin/clients'),
    createClient: (payload) =>
      request('/api/crm/admin/clients', { method: 'POST', body: JSON.stringify(payload) }),
    getClient: (clientId) => request(`/api/crm/admin/clients/${clientId}`),
    updateClient: (clientId, payload) =>
      request(`/api/crm/admin/clients/${clientId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    addCalendarPost: (clientId, payload) =>
      request(`/api/crm/admin/clients/${clientId}/calendar`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateCalendarPost: (id, payload) =>
      request(`/api/crm/admin/calendar/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteCalendarPost: (id) => request(`/api/crm/admin/calendar/${id}`, { method: 'DELETE' }),
    addContentItem: (clientId, payload) =>
      request(`/api/crm/admin/clients/${clientId}/content`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateContentItem: (id, payload) =>
      request(`/api/crm/admin/content/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteContentItem: (id) => request(`/api/crm/admin/content/${id}`, { method: 'DELETE' }),
    saveDocument: (clientId, docType, payload) =>
      request(`/api/crm/admin/clients/${clientId}/documents/${docType}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    deleteDocument: (clientId, docType) =>
      request(`/api/crm/admin/clients/${clientId}/documents/${docType}`, {
        method: 'DELETE',
      }),
    sendMessage: (clientId, body) =>
      request(`/api/crm/admin/clients/${clientId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
    listBoards: () => request('/api/crm/admin/boards'),
    deleteBoard: (id) => request(`/api/crm/admin/boards/${id}`, { method: 'DELETE' }),
    fetchReelStats: (url) =>
      request('/api/crm/admin/reels/fetch', {
        method: 'POST',
        body: JSON.stringify({ url }),
      }),
    refreshClientReels: (clientId) =>
      request(`/api/crm/admin/clients/${clientId}/reels/refresh`, {
        method: 'POST',
      }),
  },
  dm: {
    contacts: () => request('/api/crm/dm/contacts'),
    getMessages: (peerId) => request(`/api/crm/dm/${peerId}/messages`),
    sendMessage: (peerId, body) =>
      request(`/api/crm/dm/${peerId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
  },
};
