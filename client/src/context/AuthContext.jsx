import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hydrate user from localStorage on app start
  useEffect(() => {
    const stored = localStorage.getItem('nexwear_user');
    const token = localStorage.getItem('nexwear_token');
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('nexwear_user');
        localStorage.removeItem('nexwear_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { token, ...userData } = data.data;
    localStorage.setItem('nexwear_token', token);
    localStorage.setItem('nexwear_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const refreshProfile = async () => {
    const { data } = await api.get('/auth/profile');
    localStorage.setItem('nexwear_user', JSON.stringify(data.data));
    setUser(data.data);
    return data.data;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    localStorage.setItem('nexwear_user', JSON.stringify(data.data));
    setUser(data.data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('nexwear_token');
    localStorage.removeItem('nexwear_user');
    setUser(null);
  };

  const hasRole = (...roles) => !!user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole, refreshProfile, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
