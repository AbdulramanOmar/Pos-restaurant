import api from './axios';

export const ordersApi = {
  getAll: (params) => api.get('/orders', { params }).then((res) => res.data),
  getById: (id) => api.get(`/orders/${id}`).then((res) => res.data),
  create: (data) => api.post('/orders', data).then((res) => res.data),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }).then((res) => res.data),
  delete: (id) => api.delete(`/orders/${id}`).then((res) => res.data),
};
