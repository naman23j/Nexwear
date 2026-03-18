import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const initialForm = useMemo(
    () => ({
      name: user?.name || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }),
    [user?.name, user?.email]
  );

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(initialForm);
  }, [initialForm]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.newPassword && form.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      toast.error('New password and confirm password do not match.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      ...(form.newPassword
        ? {
            currentPassword: form.currentPassword,
            newPassword: form.newPassword,
          }
        : {}),
    };

    setSaving(true);
    try {
      const response = await updateProfile(payload);
      toast.success(response.message || 'Profile updated successfully.');
      setForm((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="card p-6 md:p-7">
        <div className="mb-6">
          <h2 className="text-xl font-semibold theme-text-primary">Profile Settings</h2>
          <p className="text-sm theme-text-muted mt-1">
            Update your account details and password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Name</label>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                className="input-field"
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
                required
              />
            </div>
          </div>

          <div className="theme-divider border-t pt-5">
            <h3 className="text-sm font-semibold theme-text-primary">Change Password</h3>
            <p className="text-xs theme-text-muted mt-1 mb-4">
              Leave these fields empty if you do not want to change your password.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium theme-text-secondary mb-1">Current Password</label>
                <input
                  name="currentPassword"
                  type="password"
                  value={form.currentPassword}
                  onChange={handleChange}
                  className="input-field"
                  autoComplete="current-password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium theme-text-secondary mb-1">New Password</label>
                <input
                  name="newPassword"
                  type="password"
                  value={form.newPassword}
                  onChange={handleChange}
                  className="input-field"
                  autoComplete="new-password"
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
                  autoComplete="new-password"
                />
              </div>
            </div>
          </div>

          <div className="theme-divider border-t pt-5 flex items-center justify-between gap-3">
            <p className="text-xs theme-text-muted">Role: {user?.role}</p>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
