import axios from 'axios';

/**
 * Configured Axios instance
 * Automatically attaches JWT from localStorage and handles 401 responses
 */
const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nexwear_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('nexwear_token');
      localStorage.removeItem('nexwear_user');
      window.location.href = '/landing';
    }
    return Promise.reject(error);
  }
);

export default api;
