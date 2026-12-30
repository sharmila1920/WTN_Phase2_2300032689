const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('agridirect_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const errMsg = data?.message || data?.error || `Request failed (${res.status})`;
    const error = new Error(errMsg);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),

  // Categories & Products
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') qs.set(k, v);
    });
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateProductPrice: (id, pricePerKg) =>
    request(`/products/${id}/price`, { method: 'PATCH', body: JSON.stringify({ pricePerKg }) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Farmers
  getFarmers: () => request('/farmers'),
  getMyFarmerProfile: () => request('/farmers/me'),
  updateMyFarmerProfile: (body) => request('/farmers/me', { method: 'PUT', body: JSON.stringify(body) }),
  getFarmerDashboard: () => request('/farmers/dashboard'),

  // Inventory
  getInventory: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const query = qs.toString();
    return request(`/inventory${query ? `?${query}` : ''}`);
  },
  getProductInventory: (productId) => request(`/inventory/product/${productId}`),
  getInventoryLedger: (productId) => request(`/inventory/product/${productId}/ledger`),
  restockProduct: (productId, body) =>
    request(`/inventory/product/${productId}/restock`, { method: 'POST', body: JSON.stringify(body) }),

  // Orders
  placeOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/orders/my'),
  getFarmerOrders: () => request('/orders/farmer'),
  getOrder: (id) => request(`/orders/${id}`),
  updateOrderStatus: (id, body) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  cancelOrder: (id, reason) =>
    request(`/orders/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),

  // Payments
  processPayment: (body) => request('/payments', { method: 'POST', body: JSON.stringify(body) }),
  getPaymentByOrder: (orderId) => request(`/payments/order/${orderId}`),
  getMyPayments: () => request('/payments/my'),

  // Notifications
  getMyNotifications: () => request('/notifications/my'),
  getUnreadCount: () => request('/notifications/my/unread-count'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/my/read-all', { method: 'POST' }),

  // Gateway Health
  checkHealth: () => request('/health'),
};
