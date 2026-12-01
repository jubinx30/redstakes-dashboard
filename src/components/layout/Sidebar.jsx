import {
  LayoutDashboard,
  ShoppingBag,
  Flag,
  CreditCard,
  Activity,
  Users,
  Trophy,
  MessageSquare,
  Settings,
  LogOut,
  X,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onSelectView,
  unreadInquiries,
  adminUser,
  onSignOut,
  sidebarVisible = true,
  mobileOpen,
  onCloseMobile,
}) {
  const navGroups = [
    {
      label: 'STUDIO & COMMERCE',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
        { id: 'pro-shop', label: 'Pro Shop Catalog', icon: ShoppingBag },
        { id: 'courses-club', label: 'Courses & RSG Club', icon: Flag },
        { id: 'orders', label: 'Orders & Settlements', icon: CreditCard },
        { id: 'telemetry', label: 'Telemetry & AI Coach', icon: Activity },
      ],
    },
    {
      label: 'OPERATIONS & ARENA',
      items: [
        { id: 'players', label: 'Players & Members', icon: Users },
        { id: 'arena', label: 'Arena & Tournaments', icon: Trophy },
        {
          id: 'inquiries',
          label: 'Bay & Coach Inquiries',
          icon: MessageSquare,
          badge: unreadInquiries > 0 ? `${unreadInquiries} new` : null,
        },
      ],
    },
    {
      label: 'SYSTEM',
      items: [{ id: 'settings', label: 'System Settings', icon: Settings }],
    },
  ];

  const handleNav = (id) => {
    onSelectView(id);
    if (onCloseMobile) onCloseMobile();
  };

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
        className={`fixed lg:static inset-y-0 left-0 z-50 shrink-0 flex flex-col justify-between border-r border-white/10 transition-all duration-300 ease-out ${
          mobileOpen ? 'translate-x-0 w-[280px]' : '-translate-x-full lg:translate-x-0'
        } ${
          sidebarVisible
            ? 'lg:w-[280px]'
            : 'lg:w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0 lg:pointer-events-none'
        }`}
        style={{
          background:
            'radial-gradient(circle at 20% 0%, rgba(220, 38, 38, 0.22) 0%, transparent 48%), linear-gradient(180deg, #121722 0%, #171c26 55%, #111620 100%)',
        }}
      >
        {/* Top Brand Header */}
        <div className="px-5 pt-5 pb-4 border-b border-white/10">
          <div className="flex items-center justify-between lg:justify-center relative">
            <div className="flex flex-col items-center text-center w-full">
              <div className="bg-white rounded-2xl px-4 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.35)] border border-white/80 flex items-center justify-center">
                <img
                  src="/images/rsg_logo.png"
                  alt="Red Stakes Golf"
                  className="h-[45px] w-auto object-contain"
                />
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold tracking-[0.12em] text-slate-300 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ADMIN CONSOLE • DETROIT
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="lg:hidden absolute right-0 top-0 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-2 text-xs font-bold tracking-[0.14em] text-slate-400/80 uppercase">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[15px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white/[0.11] text-white border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md'
                          : 'text-slate-300/85 hover:text-white hover:bg-white/[0.06] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isActive ? 'text-red-400' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.badge ? (
                        <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/30 shrink-0">
                          {item.badge}
                        </span>
                      ) : isActive ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444] shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Admin Profile Card */}
        <div className="p-3.5 border-t border-white/10">
          <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white/[0.05] border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={adminUser.avatar}
                alt={adminUser.name}
                className="w-9 h-9 rounded-full object-cover border border-red-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  {adminUser.name}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {adminUser.shortRole}
                </div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Lock / Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
