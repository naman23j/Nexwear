import api from './api';

const dashboardService = {
  /** Fetch all dashboard summary statistics */
  getStats: () => api.get('/dashboard/stats'),
};

export default dashboardService;
