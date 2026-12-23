import api from './axios';

export const printApi = {
  // Print a specific order silently
  printOrder: (orderId, overrideSettings = {}) =>
    api.post(`/print/order/${orderId}`, overrideSettings).then((res) => res.data),

  // Test print
  testPrint: (printerName = '') =>
    api.post('/print/test', { printerName }).then((res) => res.data),

  // Get available system printers
  getPrinters: () =>
    api.get('/print/printers').then((res) => res.data),

  // Get print settings
  getSettings: () =>
    api.get('/print/settings').then((res) => res.data),

  // Update print settings
  updateSettings: (settings) =>
    api.put('/print/settings', settings).then((res) => res.data),
};
