import api from './api';

const orderService = {
  /** Fetch all orders — supports status filter, search, pagination */
  getAll: (params = {}) => api.get('/orders', { params }),

  /** Get single order by ID */
  getById: (id) => api.get(`/orders/${id}`),

  /** Create a new order (POS checkout) */
  create: (orderData) => api.post('/orders', orderData),

  /** Update order status */
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),

  /** Delete an order */
  delete: (id) => api.delete(`/orders/${id}`),
};

export default orderService;
