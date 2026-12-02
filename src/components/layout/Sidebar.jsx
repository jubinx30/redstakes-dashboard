import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  ShoppingCart,
  CreditCard,
  MessageSquare,
  Users,
  Activity,
  LogOut,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function Sidebar({
  unreadInquiries,
  adminUser,
  onSignOut,
  sidebarVisible = true,
  mobileOpen,
  onCloseMobile,
}) {
  const navGroups = [
    {
      label: 'OVERVIEW',
      items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'COMMERCE & FINANCE',
      items: [
        { to: '/products', label: 'Products Catalog', icon: ShoppingBag },
        { to: '/coupons', label: 'Coupons', icon: Tag },
        { to: '/orders', label: 'Orders', icon: ShoppingCart },
        { to: '/payments', label: 'Payments', icon: CreditCard },
      ],
    },
    {
      label: 'COMMUNICATIONS & CMS',
      items: [
        {
          to: '/inquiries',
          label: 'Inquiries & Leads',
          icon: MessageSquare,
          badge: unreadInquiries > 0 ? unreadInquiries : null,
        },
      ],
    },
    {
      label: 'CLUB & TELEMETRY',
      items: [{ to: '/rsg-club', label: 'RSG Club', icon: Activity }],
    },
    {
      label: 'ADMINISTRATION',
      items: [{ to: '/users', label: 'Users & Members', icon: Users }],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 h-screen overflow-hidden shrink-0 flex flex-col justify-between border-r border-white/10 transition-all duration-300 ease-out ${
          mobileOpen ? 'translate-x-0 w-[256px]' : '-translate-x-full lg:translate-x-0'
        } ${
          sidebarVisible
            ? 'lg:w-[256px]'
            : 'lg:w-0 lg:border-r-0 lg:opacity-0 lg:pointer-events-none'
        }`}
        style={{
          background:
            'radial-gradient(circle at 20% 0%, rgba(220, 38, 38, 0.22) 0%, transparent 48%), linear-gradient(180deg, #121722 0%, #171c26 55%, #111620 100%)',
        }}
      >
        {/* Top Brand Header */}
        <div className="px-4 pt-4 pb-3.5 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between lg:justify-center relative">
            <div className="flex flex-col items-center text-center w-full">
              <div className="px-2 py-1 flex items-center justify-center">
                <img
                  src="/images/rsg_logo.png"
                  alt="Red Stakes Golf"
                  className="h-[36px] w-auto object-contain invert mix-blend-screen"
                />
              </div>

              <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold tracking-[0.12em] text-slate-300 uppercase">
                ADMIN CONSOLE
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="lg:hidden absolute right-0 top-0 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 mb-1.5 text-[10px] font-bold tracking-[0.14em] text-slate-400/80 uppercase">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => onCloseMobile?.()}
                      className={({ isActive }) =>
                        `w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-white/[0.12] text-white border border-white/15'
                            : 'text-slate-300/85 hover:text-white hover:bg-white/[0.06] border border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-white' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {item.badge ? (
                            <span className="ml-2 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-red-500 text-white flex items-center justify-center shrink-0">
                              {item.badge}
                            </span>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Admin Profile Card */}
        <div className="p-3 border-t border-white/10 shrink-0">
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/[0.05] border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={adminUser.avatar}
                alt={adminUser.name}
                className="w-8 h-8 rounded-full object-cover border border-red-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {adminUser.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {adminUser.shortRole}
                </div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Lock / Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
