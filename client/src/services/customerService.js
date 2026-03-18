import api from './api';

const customerService = {
  /** List all customers — supports search and pagination */
  getAll: (params = {}) => api.get('/customers', { params }),

  /** Quick autocomplete suggestions for POS */
  suggest: (q) => api.get('/customers/suggest', { params: { q } }),

  /** Get single customer with full order history */
  getById: (id) => api.get(`/customers/${id}`),

  /** Create a customer manually */
  create: (data) => api.post('/customers', data),

  /** Update customer details */
  update: (id, data) => api.put(`/customers/${id}`, data),

  /** Delete customer */
  delete: (id) => api.delete(`/customers/${id}`),
};

export default customerService;
