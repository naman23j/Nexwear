import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  MdShoppingCart,
  MdAttachMoney,
  MdWarningAmber,
  MdInventory,
} from 'react-icons/md';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import dashboardService from '../services/dashboardService';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

const formatINR = (value) => `₹ ${Number(value || 0).toLocaleString('en-IN')}`;
const PIE_COLORS = [
  '#2563eb',
  '#16a34a',
  '#d97706',
  '#b91c1c',
  '#7c3aed',
  '#0891b2',
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const { data } = await dashboardService.getStats();
      setStats(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      {/* Top summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={stats?.totalOrders ?? 0}
          icon={MdShoppingCart}
          color="indigo"
          loading={loading}
        />
        <StatCard
          title="Total Sales"
          value={formatINR(stats?.totalSales)}
          icon={MdAttachMoney}
          color="green"
          loading={loading}
        />
        <StatCard
          title="Low Stock Products"
          value={stats?.lowStockCount ?? 0}
          icon={MdWarningAmber}
          color="yellow"
          loading={loading}
        />
        <StatCard
          title="Total Products"
          value={stats?.totalProductCount ?? 0}
          icon={MdInventory}
          color="blue"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Sales chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold theme-text-primary">Sales Trend (Last 6 Months)</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.monthlySales || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="month" stroke="var(--chart-axis)" />
                <YAxis stroke="var(--chart-axis)" />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    backgroundColor: 'var(--app-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                  }}
                  labelStyle={{ color: 'var(--text-secondary)' }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--accent-bg)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category sales pie chart */}
        <div className="card p-5">
          <h2 className="text-base font-semibold theme-text-primary mb-4">Sales by Category</h2>
          {(stats?.salesByCategory || []).length === 0 ? (
            <p className="text-sm theme-text-secondary">No category sales data available.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.salesByCategory}
                    dataKey="revenue"
                    nameKey="category"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {stats.salesByCategory.map((entry, index) => (
                      <Cell
                        key={entry.category}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                        stroke="var(--app-surface)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatINR(value)}
                    contentStyle={{
                      backgroundColor: 'var(--app-surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                    }}
                    labelStyle={{ color: 'var(--text-secondary)' }}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'var(--text-secondary)' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Low stock list */}
        <div className="card p-5">
          <h2 className="text-base font-semibold theme-text-primary mb-4">Low Stock Alerts</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {(stats?.lowStockProducts || []).length === 0 ? (
              <p className="text-sm theme-text-secondary">No low stock items right now.</p>
            ) : (
              stats.lowStockProducts.map((product) => (
                <div key={product._id} className="theme-surface-muted flex items-center justify-between border rounded-xl px-3 py-2.5 transition-colors">
                  <div>
                    <p className="text-sm font-medium theme-text-primary">{product.name}</p>
                    <p className="text-xs theme-text-muted">{product.category}</p>
                  </div>
                  <span className="badge-red">{product.stock} left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card p-5">
        <h2 className="text-base font-semibold theme-text-primary mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left theme-text-secondary border-b theme-divider">
                <th className="pb-2 font-medium">Order #</th>
                <th className="pb-2 font-medium">Customer</th>
                <th className="pb-2 font-medium">Total</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentOrders || []).map((order) => (
                <tr key={order._id} className="theme-row border-b transition-colors">
                  <td className="py-2.5 font-medium theme-text-primary">{order.orderNumber}</td>
                  <td className="py-2.5 theme-text-secondary">{order.customer?.name}</td>
                  <td className="py-2.5 theme-text-primary">{formatINR(order.total)}</td>
                  <td className="py-2.5">
                    <span className={order.status === 'Completed' ? 'badge-green' : 'badge-yellow'}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-2.5 theme-text-muted">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {(stats?.recentOrders || []).length === 0 && (
                <tr>
                  <td colSpan="5" className="py-6 text-center theme-text-muted">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
