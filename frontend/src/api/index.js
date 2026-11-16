import { api, toQuery } from './client';

export const authApi = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password) => api('/auth/register', { method: 'POST', body: { name, email, password } }),
  google: (idToken) => api('/auth/google', { method: 'POST', body: { idToken } }),
  me: () => api('/auth/me'),
};

export const catalogApi = {
  categories: () => api('/categories'),
  products: (params, signal) => api(`/products${toQuery(params)}`, { signal }),
  product: (slug) => api(`/products/${encodeURIComponent(slug)}`),
};

export const cartApi = {
  get: () => api('/cart'),
  add: (variantId, quantity) => api('/cart/items', { method: 'POST', body: { variantId, quantity } }),
  setQuantity: (variantId, quantity) => api(`/cart/items/${variantId}`, { method: 'PATCH', body: { quantity } }),
  remove: (variantId) => api(`/cart/items/${variantId}`, { method: 'DELETE' }),
  clear: () => api('/cart', { method: 'DELETE' }),
};

export const ordersApi = {
  create: (shipping) => api('/orders', { method: 'POST', body: shipping }),
  list: () => api('/orders'),
  get: (id) => api(`/orders/${id}`),
  cancel: (id) => api(`/orders/${id}/cancel`, { method: 'POST' }),
};

export const adminApi = {
  lowStock: () => api('/admin/stock/low'),
  categories: () => api('/admin/categories'),
  createCategory: (name) => api('/admin/categories', { method: 'POST', body: { name } }),
  renameCategory: (id, name) => api(`/admin/categories/${id}`, { method: 'PUT', body: { name } }),
  deleteCategory: (id) => api(`/admin/categories/${id}`, { method: 'DELETE' }),
  products: (params) => api(`/admin/products${toQuery(params)}`),
  product: (id) => api(`/admin/products/${id}`),
  createProduct: (data) => api('/admin/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => api(`/admin/products/${id}`, { method: 'PUT', body: data }),
  deactivateProduct: (id) => api(`/admin/products/${id}`, { method: 'DELETE' }),
  addVariant: (productId, data) => api(`/admin/products/${productId}/variants`, { method: 'POST', body: data }),
  updateVariant: (id, data) => api(`/admin/variants/${id}`, { method: 'PUT', body: data }),
  setStock: (id, stock) => api(`/admin/variants/${id}/stock`, { method: 'PATCH', body: { stock } }),
  deactivateVariant: (id) => api(`/admin/variants/${id}`, { method: 'DELETE' }),
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api('/admin/uploads', { method: 'POST', formData });
  },
  orders: (params) => api(`/admin/orders${toQuery(params)}`),
  order: (id) => api(`/admin/orders/${id}`),
  setOrderStatus: (id, status) => api(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status } }),
};
