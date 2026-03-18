import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MdDashboard,
  MdInventory2,
  MdShoppingCart,
  MdPointOfSale,
  MdPeople,
} from 'react-icons/md';
import nexwearLogo from '../assets/nexwear-logo.svg';

const navItems = [
  { to: '/', label: 'Dashboard', icon: MdDashboard, end: true, roles: ['admin', 'manager', 'cashier'] },
  { to: '/inventory', label: 'Inventory', icon: MdInventory2, roles: ['admin', 'manager'] },
  { to: '/orders', label: 'Orders', icon: MdShoppingCart, roles: ['admin', 'manager', 'cashier'] },
  { to: '/pos', label: 'Point of Sale', icon: MdPointOfSale, roles: ['admin', 'manager', 'cashier'] },
  { to: '/customers', label: 'Customers', icon: MdPeople, roles: ['admin', 'manager'] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const allowedItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <aside className="theme-sidebar w-72 flex flex-col shrink-0 border-r">
      {/* Brand */}
      <div className="px-6 py-5 border-b theme-divider">
        <div className="theme-brand-shell rounded-2xl border p-3.5">
          <div className="flex items-center gap-3">
            <div className="theme-brand-mark w-10 h-10 rounded-2xl flex items-center justify-center">
              <img src={nexwearLogo} alt="Nexwear logo" className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold theme-text-primary text-[1.65rem] leading-none tracking-tight">Nexwear</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-5 space-y-1.5">
        {allowedItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `theme-nav-link flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'theme-nav-link-active border'
                  : 'border border-transparent'
              }`
            }
          >
            <Icon className="text-xl shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t theme-divider">
        <p className="text-xs theme-text-muted text-center">&copy; 2026 Nexwear</p>
      </div>
    </aside>
  );
}
