import api from './api';

const productService = {
  /** Fetch all products — supports search, category, pagination */
  getAll: (params = {}) => api.get('/products', { params }),

  /** Get single product */
  getById: (id) => api.get(`/products/${id}`),

  /** Create product with optional image (formData includes file) */
  create: (formData) =>
    api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Update product — send formData if image changes */
  update: (id, formData) =>
    api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Delete product */
  delete: (id) => api.delete(`/products/${id}`),
};

export default productService;
