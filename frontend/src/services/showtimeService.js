import api from './api';

export const showtimeService = {
  getByMovie: (movieId, params) => api.get(`/showtimes/movie/${movieId}`, { params }),
  getById: (id) => api.get(`/showtimes/${id}`),
  create: (data) => api.post('/showtimes', data),
  update: (id, data) => api.put(`/showtimes/${id}`, data),
  delete: (id) => api.delete(`/showtimes/${id}`),
};
