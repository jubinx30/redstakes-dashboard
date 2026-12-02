import {
  Package,
  Tag,
  MessageSquare,
  DollarSign,
  ShoppingCart,
  ArrowRight,
  Plus,
  CreditCard,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CategoryValuationChart } from '../charts/Charts';

export default function OverviewView({
  products,
  coupons,
  orders,
  inquiries,
  onOpenAddProduct,
  onOpenAddCoupon,
  onOpenRecordSettlement,
}) {
  const navigate = useNavigate();

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const paidRevenue = orders
    .filter((o) => o.status === 'Paid')
    .reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const unreadInquiries = inquiries.filter((i) => i.status === 'Unread');
  const activeCouponsCount = coupons.filter((c) => c.status === 'Active').length;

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
      label: 'PRO SHOP CATALOG',
      value: products.length,
      sub: '365-Day Money-Back',
      pill: 'Products',
      pillClass: 'bg-slate-500/15 text-[var(--text-secondary)] border-slate-500/25',
      icon: Package,
      iconClass: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
      route: '/products',
    },
    {
      label: 'ACTIVE COUPONS',
      value: activeCouponsCount,
      sub: 'BF20 • SERVICE15 (15%)',
      pill: 'Promos',
      pillClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
      icon: Tag,
      iconClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
      route: '/coupons',
    },
    {
      label: 'TOTAL ORDERS',
      value: orders.length,
      sub: 'Studios, Monitors & Club',
      pill: 'Orders',
      pillClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
      icon: ShoppingCart,
      iconClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
      route: '/orders',
    },
    {
      label: 'TOTAL PAYMENTS',
      value: `$${totalRevenue.toLocaleString()}`,
      sub: 'Wire, Affirm & Card',
      pill: 'Settled',
      pillClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      icon: DollarSign,
      iconClass: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      route: '/payments',
    },
    {
      label: 'INQUIRIES & LEADS',
      value: unreadInquiries.length,
      sub: 'Room Fit & Concierge',
      pill: 'Unread',
      pillClass: 'bg-red-500/15 text-red-400 border-red-500/25',
      icon: MessageSquare,
      iconClass: 'bg-red-500/15 text-red-400 border-red-500/25',
      route: '/inquiries',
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
    <div className="space-y-5">
      {/* Row 1: 5 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              onClick={() => navigate(kpi.route)}
              className="text-left glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2.5">
                <span className="text-[11px] font-bold tracking-[0.06em] text-[var(--text-muted)] uppercase">
                  {kpi.label}
                </span>
                <span className={`p-1.5 rounded-lg border ${kpi.iconClass}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="my-2.5 text-2xl sm:text-[26px] font-bold font-mono-tech tracking-tight text-[var(--text-primary)]">
                {kpi.value}
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs text-[var(--text-muted)] truncate">
                  {kpi.sub}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${kpi.pillClass}`}
                >
                  {kpi.pill}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Row 2: Revenue by Category (8 cols) + Latest Inquiries (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-wide uppercase text-[var(--text-primary)]">
                REVENUE BY CATEGORY
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Order &amp; payment revenue across Pro Shop categories (Studios, Monitors, Bays, Gear)
              </p>
            </div>
            <button
              onClick={() => navigate('/payments')}
              className="glass-btn glass-btn-secondary px-3 py-1.5 text-xs"
            >
              View Payments
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <CategoryValuationChart
            data={categorySales}
            unitSingular="order"
            unitPlural="orders"
          />

          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Total across {orders.length} Pro Shop orders</span>
            <span className="font-semibold text-[var(--text-secondary)]">
              Settled (Paid): ${paidRevenue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Latest Inquiries */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold tracking-wide uppercase text-[var(--text-primary)]">
                  INQUIRIES &amp; LEADS
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Room fit checks &amp; Pro Shop concierge
                </p>
              </div>
              <button
                onClick={() => navigate('/inquiries')}
                className="glass-btn glass-btn-secondary px-3 py-1.5 text-xs shrink-0"
              >
                View
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {inquiries.slice(0, 3).map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => navigate('/inquiries')}
                  className="p-3 rounded-xl glass-elevated hover:border-[var(--border-strong)] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {inq.sender}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                        inq.status === 'Unread'
                          ? 'bg-red-500/15 text-red-400 border-red-500/25'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1 font-medium">
                    {inq.subject}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{inq.channel}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {inq.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Brighton HQ Concierge Inbox</span>
            <button
              onClick={() => navigate('/inquiries')}
              className="font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
            >
              Open Inbox
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Recent Orders (8 cols) + Quick Actions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-wide uppercase text-[var(--text-primary)]">
                RECENT ORDERS
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Latest simulator &amp; Pro Shop acquisitions via Wire, Affirm &amp; Card
              </p>
            </div>
            <button
              onClick={() => navigate('/orders')}
              className="glass-btn glass-btn-secondary px-3 py-1.5 text-xs"
            >
              All Orders
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-2 pr-3">ORDER #</th>
                  <th className="py-2 pr-3">CUSTOMER</th>
                  <th className="py-2 pr-3 hidden sm:table-cell">PRODUCT</th>
                  <th className="py-2 pr-3">AMOUNT</th>
                  <th className="py-2 pr-3">STATUS</th>
                  <th className="py-2 text-right">DATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs sm:text-[13px]">
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate('/orders')}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pr-3 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {order.customer}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)] hidden sm:table-cell max-w-[190px] truncate">
                      {order.product}
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      ${Number(order.amount).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {order.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                      {order.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-red-400" />
              <h2 className="text-sm sm:text-base font-bold tracking-wide uppercase text-[var(--text-primary)]">
                QUICK ACTIONS
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-3.5">
              Shortcuts for catalog, promo codes, payments &amp; leads.
            </p>

            <div className="space-y-2">
              <button
                onClick={onOpenAddProduct}
                className="w-full glass-btn glass-btn-primary px-3.5 py-2.5 text-xs sm:text-[13px] justify-between"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" />
                  Add Pro Shop Product
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-80" />
              </button>

              <button
                onClick={onOpenAddCoupon}
                className="w-full glass-btn glass-btn-secondary px-3.5 py-2.5 text-xs sm:text-[13px] justify-between"
              >
                <span className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                  Create Promo Coupon
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={onOpenRecordSettlement}
                className="w-full glass-btn glass-btn-secondary px-3.5 py-2.5 text-xs sm:text-[13px] justify-between"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  Record Payment Settlement
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => navigate('/inquiries')}
                className="w-full glass-btn glass-btn-secondary px-3.5 py-2.5 text-xs sm:text-[13px] justify-between"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  Review Inquiries &amp; Leads
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
