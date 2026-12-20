const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';
export const CUSTOMER_TOKEN_KEY = 'orenfold_token';
export const ADMIN_TOKEN_KEY = 'orenfold_admin_token';

export function getStoredToken(scope = 'customer') {
  return localStorage.getItem(scope === 'admin' ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY);
}

export async function apiRequest(endpoint, options = {}) {
  const { authScope = 'customer', headers: customHeaders, ...fetchOptions } = options;
  const token = getStoredToken(authScope);
  const headers = {
    'Content-Type': 'application/json',
    ...(customHeaders || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        query.set(k, v);
      }
    });
    const qs = query.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (slugOrId) => apiRequest(`/products/${encodeURIComponent(slugOrId)}`),
  createProduct: (payload) =>
    apiRequest('/products', { method: 'POST', authScope: 'admin', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    apiRequest(`/products/${id}`, { method: 'PUT', authScope: 'admin', body: JSON.stringify(payload) }),
  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE', authScope: 'admin' }),

  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: (authScope = 'customer') => apiRequest('/auth/me', { authScope }),
  updateLocation: (payload) =>
    apiRequest('/auth/location', { method: 'PUT', body: JSON.stringify(payload) }),

  createOrder: (payload) =>
    apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => apiRequest('/orders/mine'),
  cancelMyOrder: (id) => apiRequest(`/orders/${id}/cancel`, { method: 'PATCH' }),
  getAllOrders: () => apiRequest('/orders', { authScope: 'admin' }),
  updateOrderStatus: (id, status) =>
    apiRequest(`/orders/${id}/status`, { method: 'PATCH', authScope: 'admin', body: JSON.stringify({ status }) }),

  subscribeNewsletter: (email) =>
    apiRequest('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),

  getAdminSummary: () => apiRequest('/admin/summary', { authScope: 'admin' }),
};
