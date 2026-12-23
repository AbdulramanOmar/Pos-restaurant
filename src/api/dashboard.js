import api from './axios';

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats').then((res) => res.data),
  getChartData: () => api.get('/dashboard/charts').then((res) => res.data),
};
