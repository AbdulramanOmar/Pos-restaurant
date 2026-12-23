import api from './axios';

export const reportsApi = {
  getReports: (period = 'today') => api.get('/reports', { params: { period } }).then((res) => res.data),
};
