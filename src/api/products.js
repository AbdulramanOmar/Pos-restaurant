import api from './axios';

export const productsApi = {
  getAll: (params) => api.get('/products', { params }).then((res) => res.data),
  getById: (id) => api.get(`/products/${id}`).then((res) => res.data),
  create: (data) => api.post('/products', data).then((res) => res.data),
  update: (id, data) => api.put(`/products/${id}`, data).then((res) => res.data),
  delete: (id) => api.delete(`/products/${id}`).then((res) => res.data),
  toggleAvailability: (id) => api.patch(`/products/${id}/toggle`).then((res) => res.data),
};
