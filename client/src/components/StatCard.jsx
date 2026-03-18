/**
 * StatCard — reusable dashboard summary card
 */
export default function StatCard({ title, value, icon: Icon, color = 'indigo', subtitle, loading }) {
  const colorMap = {
    indigo: { icon: 'theme-avatar border' },
    green: { icon: 'theme-avatar border' },
    yellow: { icon: 'theme-avatar border' },
    red: { icon: 'theme-avatar border' },
    blue: { icon: 'theme-avatar border' },
  };

  const c = colorMap[color] || colorMap.indigo;

  return (
    <div className="card p-5 flex items-start gap-4 hover:-translate-y-0.5">
      <div className={`${c.icon} rounded-xl p-3 shrink-0`}>
        {Icon && <Icon className="text-2xl text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm theme-text-secondary font-medium">{title}</p>
        {loading ? (
          <div className="h-7 w-24 animate-pulse rounded mt-1 theme-surface-muted" />
        ) : (
          <p className="text-2xl font-bold theme-text-primary mt-0.5 truncate">{value}</p>
        )}
        {subtitle && <p className="text-xs theme-text-muted mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
