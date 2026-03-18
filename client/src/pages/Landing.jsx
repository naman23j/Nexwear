import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MdStorefront, MdShoppingCart, MdAdminPanelSettings, MdPerson, MdVisibility } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

const roles = [
  {
    id: 'admin',
    label: 'Admin',
    icon: MdAdminPanelSettings,
    description: 'Full system access',
    email: 'admin@nexwear.com',
    password: 'admin123',
    permissions: ['Dashboard', 'Inventory', 'Orders', 'POS', 'Customers', 'User Management'],
  },
  {
    id: 'manager',
    label: 'Manager',
    icon: MdPerson,
    description: 'Manage inventory & staff',
    email: 'manager@nexwear.com',
    password: 'manager123',
    permissions: ['Dashboard', 'Inventory', 'Orders', 'POS', 'Customers'],
  },
  {
    id: 'cashier',
    label: 'Cashier',
    icon: MdShoppingCart,
    description: 'Process sales & view orders',
    email: 'cashier@nexwear.com',
    password: 'cashier123',
    permissions: ['Dashboard', 'Orders', 'POS'],
  },
  {
    id: 'guest',
    label: 'Guest (Demo)',
    icon: MdVisibility,
    description: 'View-only access',
    email: 'guest@nexwear.com',
    password: 'guest123',
    permissions: ['Dashboard', 'Orders (view only)'],
  },
];

export default function Landing() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const selected = roles.find((r) => r.id === selectedRole);

  const handleLogin = async () => {
    if (!selected) return toast.error('Please select a role first.');

    setLoading(true);
    try {
      await login(selected.email, selected.password);
      toast.success(`Welcome, ${selected.label}!`);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || `Login failed for ${selected.label}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="theme-shell min-h-screen flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="theme-brand-mark w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl">
          <MdStorefront />
        </div>
        <h1 className="text-4xl font-bold theme-text-primary">Nexwear Admin</h1>
        <p className="text-lg theme-text-secondary mt-2">Retail Management System</p>
        <p className="text-sm theme-text-muted mt-1">Select your role and login to get started</p>
      </div>

      {/* Role Selection */}
      <div className="w-full max-w-5xl mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`card p-6 text-center transition-all duration-200 ${
                  isSelected
                    ? 'border-2 border-blue-500 theme-surface-muted'
                    : 'border hover:theme-surface-muted'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 text-2xl ${
                  isSelected ? 'theme-brand-mark' : 'theme-surface-muted'
                }`}>
                  <Icon />
                </div>
                <h3 className="font-semibold theme-text-primary text-sm">{role.label}</h3>
                <p className="text-xs theme-text-muted mt-1">{role.description}</p>
                <div className="mt-3 pt-3 border-t theme-divider">
                  <p className="text-xs theme-text-muted mb-2">Can access:</p>
                  <ul className="text-xs space-y-1">
                    {role.permissions.map((perm) => (
                      <li key={perm} className="theme-text-secondary">
                        ✓ {perm}
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Login Form */}
      {selected && (
        <div className="w-full max-w-md card p-8 animate-fadeIn">
          <div className="text-center mb-6">
            <div className="theme-brand-mark w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 text-2xl">
              <selected.icon />
            </div>
            <h2 className="text-2xl font-bold theme-text-primary">Login as {selected.label}</h2>
            <p className="text-xs theme-text-muted mt-1">Demo credentials pre-filled</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium theme-text-secondary mb-1">Email</label>
              <input
                type="email"
                value={selected.email}
                readOnly
                className="input-field bg-opacity-50 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium theme-text-secondary mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={selected.password}
                  readOnly
                  className="input-field bg-opacity-50 cursor-not-allowed pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted hover:theme-text-primary"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="btn-primary w-full py-2.5 mt-6"
            >
              {loading ? 'Logging in...' : `Login as ${selected.label}`}
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setSelectedRole(null)}
              className="text-xs theme-text-secondary hover:theme-text-primary transition-colors"
            >
              ← Change Role
            </button>
          </div>
        </div>
      )}

      {!selected && (
        <div className="w-full max-w-md text-center">
          <p className="text-sm theme-text-muted">
            Click a role above to see demo credentials and permissions
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 text-center text-xs theme-text-muted">
        <p>Don't have credentials?</p>
        <a href="/register" className="theme-text-primary font-medium hover:underline">
          Register as Cashier
        </a>
      </div>
    </div>
  );
}
