import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MdStorefront } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: 'admin@nexwear.com', password: 'admin123' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="theme-shell min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md card p-8">
        <div className="text-center mb-8">
          <div className="theme-brand-mark w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 text-3xl">
            <MdStorefront />
          </div>
          <h1 className="text-2xl font-bold theme-text-primary">Nexwear Admin</h1>
          <p className="text-sm theme-text-secondary mt-1">Sign in to manage POS and inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full py-2.5" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <span className="theme-text-muted">Don't have an account? </span>
          <a href="/register" className="theme-text-primary font-medium hover:underline">
            Create One
          </a>
        </div>

        <div className="mt-5 text-xs theme-text-muted text-center">
          Demo credentials pre-filled from seed data
        </div>
      </div>
    </div>
  );
}
