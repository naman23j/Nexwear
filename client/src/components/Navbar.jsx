import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MdDarkMode, MdLightMode, MdLogout, MdPerson, MdExpandMore, MdSettings } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const pageTitles = {
  '/': 'Dashboard',
  '/inventory': 'Inventory',
  '/orders': 'Orders',
  '/pos': 'Point of Sale',
  '/profile': 'Profile Settings',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <header className="theme-header border-b px-6 py-3.5 flex items-center justify-between shrink-0 backdrop-blur-md">
      <div>
        <h1 className="text-lg font-semibold theme-text-primary">{pageTitles[pathname] || 'Nexwear'}</h1>
        <p className="text-xs theme-text-muted">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle inline-flex items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition-colors"
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? <MdLightMode className="text-lg" /> : <MdDarkMode className="text-lg" />}
        </button>

        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="theme-surface-muted border rounded-xl px-2.5 py-2 flex items-center gap-2 transition-colors"
          >
            <div className="theme-surface-muted theme-divider w-8 h-8 border rounded-full flex items-center justify-center">
              <MdPerson className="text-lg theme-text-secondary" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium leading-none theme-text-primary">{user?.name}</p>
              <p className="text-xs theme-text-muted mt-0.5 capitalize">{user?.role}</p>
            </div>
            <MdExpandMore className="theme-text-muted" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 card p-2 z-20">
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="theme-icon-button flex items-center gap-2 px-3 py-2 rounded-lg text-sm w-full"
              >
                <MdSettings className="text-base" />
                Profile Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full mt-1 btn-danger text-sm flex items-center justify-center gap-2 py-2"
              >
                <MdLogout className="text-base" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
