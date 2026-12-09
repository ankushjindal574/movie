import api from './api';

export const paymentService = {
  // Process payment for a booking
  processPayment: (bookingId) => api.post('/payments/process', { bookingId }),

  // Get payment status for a booking
  getStatus: (bookingId) => api.get(`/payments/status/${bookingId}`),
};
