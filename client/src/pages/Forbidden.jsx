import { Link } from 'react-router-dom';
import { MdLockOutline } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

export default function Forbidden() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen theme-shell flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl theme-surface-muted border flex items-center justify-center mb-4">
          <MdLockOutline className="text-2xl theme-text-primary" />
        </div>
        <h1 className="text-2xl font-bold theme-text-primary">Access Denied</h1>
        <p className="text-sm theme-text-muted mt-2">
          Your role {user?.role ? `(${user.role})` : ''} does not have permission to open this page.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2">
          <Link to="/" className="btn-primary">Go to Dashboard</Link>
          <Link to="/pos" className="btn-secondary">Go to POS</Link>
        </div>
      </div>
    </div>
  );
}
