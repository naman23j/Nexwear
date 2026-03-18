import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MdStorefront } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.name.trim()) {
      return toast.error('Name is required.');
    }
    
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters.');
    }
    
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match.');
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      
      const data = await res.json();
      if (!res.ok) {
        return toast.error(data.message || 'Registration failed.');
      }

      // Auto-login after successful registration
      const userData = data.data;
      localStorage.setItem('nexwear_token', userData.token);
      localStorage.setItem('nexwear_user', JSON.stringify({ _id: userData._id, name: userData.name, email: userData.email, role: userData.role }));
      
      toast.success('Account created! Welcome aboard.');
      navigate('/');
    } catch (error) {
      toast.error('Registration failed. Please try again.');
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
          <h1 className="text-2xl font-bold theme-text-primary">Create Account</h1>
          <p className="text-sm theme-text-secondary mt-1">Register as a cashier to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Full Name</label>
            <input
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className="input-field"
              placeholder="John Smith"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="input-field"
              placeholder="john@example.com"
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
              placeholder="At least 6 characters"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              className="input-field"
              placeholder="Re-enter password"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full py-2.5" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <span className="theme-text-muted">Already have an account? </span>
          <Link to="/login" className="theme-text-primary font-medium hover:underline">
            Sign In
          </Link>
        </div>

        <div className="mt-5 text-xs theme-text-muted text-center">
          You'll be created as a <strong>Cashier</strong>. Contact an admin to upgrade.
        </div>
      </div>
    </div>
  );
}
