import {
  Package,
  Radio,
  MessageSquare,
  DollarSign,
  Users,
  ArrowRight,
  Plus,
  CreditCard,
  Activity,
  Trophy,
  ShieldCheck,
  Clock,
  Camera,
  Sun,
  User,
} from 'lucide-react';
import { CategoryValuationChart } from '../charts/Charts';

export default function OverviewView({
  products,
  orders,
  inquiries,
  players,
  bays,
  onNavigate,
  onOpenAddProduct,
  onOpenRecordSettlement,
}) {
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const paidRevenue = orders
    .filter((o) => o.status === 'Paid')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const unreadInquiries = inquiries.filter((i) => i.status === 'Unread');
  const activeBaysCount = bays.filter((b) => b.status === 'Active Session').length;
  const calibratingBaysCount = bays.filter((b) => b.status === 'Calibrating').length;
  const availableBaysCount = Math.max(bays.length - activeBaysCount - calibratingBaysCount, 0);
  const bayUtilizationPct = bays.length > 0 ? Math.round((activeBaysCount / bays.length) * 100) : 0;

  // Group actual order revenue by category
  const categorySales = ['Studios', 'Monitors', 'Bays', 'Gear'].map((cat) => {
    const catOrders = orders.filter((o) => o.category === cat);
    const totalSales = catOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
    return {
      label: cat,
      value: Math.round(totalSales),
      count: catOrders.length,
    };
  });

  const kpis = [
    {
      label: 'TOTAL CATALOG ITEMS',
      value: products.length,
      sub: 'Studios, Monitors & Bays',
      pill: 'Inventory',
      pillClass: 'bg-slate-500/15 text-[var(--text-secondary)] border-slate-500/25',
      icon: Package,
      iconClass: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
      target: 'pro-shop',
    },
    {
      label: 'ACTIVE STUDIO BAYS',
      value: `${activeBaysCount}/${bays.length}`,
      sub: '3,200 FPS Dual-Vision',
      pill: 'Online',
      pillClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
      icon: Radio,
      iconClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
      target: 'telemetry',
    },
    {
      label: 'INQUIRIES & REVIEWS',
      value: unreadInquiries.length,
      sub: 'Bay Builds & AI Coach',
      pill: 'Inquiries',
      pillClass: 'bg-red-500/15 text-red-400 border-red-500/25',
      icon: MessageSquare,
      iconClass: 'bg-red-500/15 text-red-400 border-red-500/25',
      target: 'inquiries',
    },
    {
      label: 'TOTAL SETTLEMENTS',
      value: `$${totalRevenue.toLocaleString()}`,
      sub: 'Wire, Affirm & Card',
      pill: 'Settlements',
      pillClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      icon: DollarSign,
      iconClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      target: 'orders',
    },
    {
      label: 'GOLFERS & FOUNDERS',
      value: players.length * 284 + 8,
      sub: 'RSG Club & VIPs',
      pill: 'Members',
      pillClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
      icon: Users,
      iconClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
      target: 'players',
    },
  ];

  const getStatusStyle = (status) => {
    if (status === 'Paid') {
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25';
    }
    if (status === 'In Production') {
      return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25';
    }
    return 'bg-amber-500/15 text-amber-400 border-amber-500/25';
  };

  return (
    <div className="space-y-6">
      {/* Row 1: 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={() => onNavigate(kpi.target)}
              className="text-left glass-card glass-card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-bold tracking-[0.06em] text-[var(--text-muted)] uppercase">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-xl border ${kpi.iconClass}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>

              <div className="my-3 text-3xl sm:text-[32px] font-bold font-mono-tech tracking-tight text-[var(--text-primary)]">
                {kpi.value}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-sm text-[var(--text-muted)] truncate">
                  {kpi.sub}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${kpi.pillClass}`}
                >
                  {kpi.pill}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Row 2: Live Studio Bays & Telemetry (8 cols) + Latest Inquiries (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue by Category Bar Chart */}
        <div className="lg:col-span-8 glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-[var(--text-primary)]">
                REVENUE BY CATEGORY
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">
                Actual order &amp; settlement revenue across Pro Shop categories
              </p>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="glass-btn glass-btn-secondary px-3.5 py-2 text-sm"
            >
              View Orders
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <CategoryValuationChart
            data={categorySales}
            unitSingular="order"
            unitPlural="orders"
          />

          <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)]">
            <span>Total across {orders.length} studio &amp; Pro Shop orders</span>
            <span className="font-semibold text-[var(--text-secondary)]">
              Settled (Paid): ${paidRevenue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Latest Inquiries */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-[var(--text-primary)]">
                  LATEST INQUIRIES
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-0.5">
                  Custom bay builds &amp; AI Coach requests
                </p>
              </div>
              <button
                onClick={() => onNavigate('inquiries')}
                className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-sm shrink-0"
              >
                View
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {inquiries.slice(0, 3).map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => onNavigate('inquiries')}
                  className="p-3.5 rounded-xl glass-elevated hover:border-[var(--border-strong)] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {inq.sender}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0 ${inq.status === 'Unread'
                        ? 'bg-red-500/15 text-red-400 border-red-500/25'
                        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                        }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-1 font-medium">
                    {inq.subject}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{inq.channel}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {inq.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-sm">
            <span className="text-[var(--text-muted)]">Live Concierge &amp; Coach Inbox</span>
            <button
              onClick={() => onNavigate('inquiries')}
              className="font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
            >
              Open Inbox
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Recent Orders & Settlements (8 cols) + Studio Quick Actions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-[var(--text-primary)]">
                RECENT ORDERS &amp; STUDIO SETTLEMENTS
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">
                Latest hardware &amp; Club Edition acquisitions via Wire, Affirm &amp; Card
              </p>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="glass-btn glass-btn-secondary px-3.5 py-2 text-sm"
            >
              All Orders
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-2.5 pr-4">ORDER #</th>
                  <th className="py-2.5 pr-4">GOLFER / BUYER</th>
                  <th className="py-2.5 pr-4 hidden sm:table-cell">PACKAGE</th>
                  <th className="py-2.5 pr-4">SETTLEMENT</th>
                  <th className="py-2.5 pr-4">STATUS</th>
                  <th className="py-2.5 text-right">DATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm sm:text-[15px]">
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => onNavigate('orders')}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 pr-4 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="py-3.5 pr-4 text-[var(--text-secondary)] whitespace-nowrap">
                      {order.customer}
                    </td>
                    <td className="py-3.5 pr-4 text-[var(--text-muted)] hidden sm:table-cell max-w-[200px] truncate">
                      {order.product}
                    </td>
                    <td className="py-3.5 pr-4 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      ${Number(order.amount).toLocaleString()}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                      {order.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Studio Quick Actions */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-red-400" />
              <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-[var(--text-primary)]">
                STUDIO QUICK ACTIONS
              </h2>
            </div>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Direct administrative shortcuts for Pro Shop, bays &amp; settlements.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={onOpenAddProduct}
                className="w-full glass-btn glass-btn-primary px-4 py-3 text-sm sm:text-[15px] justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4" />
                  Add Pro Shop Product
                </span>
                <ArrowRight className="w-4 h-4 opacity-80" />
              </button>

              <button
                onClick={onOpenRecordSettlement}
                className="w-full glass-btn glass-btn-secondary px-4 py-3 text-sm sm:text-[15px] justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  Record Studio Settlement
                </span>
                <ArrowRight className="w-4 h-4 opacity-60" />
              </button>

              <button
                onClick={() => onNavigate('telemetry')}
                className="w-full glass-btn glass-btn-secondary px-4 py-3 text-sm sm:text-[15px] justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Launch Telemetry &amp; Bay Check
                </span>
                <ArrowRight className="w-4 h-4 opacity-60" />
              </button>

              <button
                onClick={() => onNavigate('arena')}
                className="w-full glass-btn glass-btn-secondary px-4 py-3 text-sm sm:text-[15px] justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Manage Arena Tournaments
                </span>
                <ArrowRight className="w-4 h-4 opacity-60" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
