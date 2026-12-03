import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  ShoppingCart,
  CreditCard,
  MessageSquare,
  Users,
  Activity,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

export default function Sidebar({
  unreadInquiries,
  adminUser,
  onSignOut,
  sidebarVisible = true,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState(() => ({
    'RSG Club': location.pathname.startsWith('/rsg-club'),
  }));

  useEffect(() => {
    if (location.pathname.startsWith('/rsg-club')) {
      setExpandedMenus((prev) => (prev['RSG Club'] ? prev : { ...prev, 'RSG Club': true }));
    }
  }, [location.pathname]);

  const toggleMenu = (label) => {
    setExpandedMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const navGroups = [
    {
      label: 'OVERVIEW',
      items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'COMMERCE & FINANCE',
      items: [
        { to: '/products', label: 'Products Catalog', icon: ShoppingBag },
        { to: '/orders', label: 'Orders', icon: ShoppingCart },
        { to: '/coupons', label: 'Coupons', icon: Tag },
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
      items: [
        {
          label: 'RSG Club',
          icon: Activity,
          basePath: '/rsg-club',
          children: [
            {
              to: '/rsg-club/live-events',
              label: 'Live Events & Play',
              activeMatch: (path) =>
                path === '/rsg-club/live-events' || path.startsWith('/rsg-club/events/'),
            },
            {
              to: '/rsg-club/featured-courses',
              label: 'Featured Courses',
              activeMatch: (path) =>
                path === '/rsg-club/featured-courses' || path.startsWith('/rsg-club/courses/'),
            },
          ],
        },
      ],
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
        className={`fixed inset-y-0 left-0 z-50 h-screen overflow-hidden shrink-0 flex flex-col justify-between bg-[var(--bg-card-solid)] text-[var(--text-primary)] border-r border-[var(--border-subtle)] transition-all duration-300 ease-out ${
          mobileOpen ? 'translate-x-0 w-[256px]' : '-translate-x-full lg:translate-x-0'
        } ${
          sidebarVisible
            ? 'lg:w-[256px]'
            : 'lg:w-0 lg:border-r-0 lg:opacity-0 lg:pointer-events-none'
        }`}
      >
        {/* Top Brand Header */}
        <div className="px-4 pt-4 pb-3.5 border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center justify-between lg:justify-center relative">
            <div className="flex flex-col items-center text-center w-full">
              <div className="px-2 py-1 flex items-center justify-center">
                <img
                  src="/images/rsg_logo.png"
                  alt="Red Stakes Golf"
                  className="h-[36px] w-auto object-contain invert mix-blend-screen light:invert-0 light:mix-blend-multiply"
                />
              </div>

            </div>

            <button
              onClick={onCloseMobile}
              className="lg:hidden absolute right-0 top-0 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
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
              <div className="px-2.5 mb-1.5 text-[10px] font-bold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  if (item.children) {
                    const isOpen = !!expandedMenus[item.label];
                    const hasActiveChild = item.children.some((child) =>
                      child.activeMatch
                        ? child.activeMatch(location.pathname)
                        : location.pathname === child.to
                    );
                    return (
                      <div key={item.label}>
                        <button
                          type="button"
                          onClick={() => toggleMenu(item.label)}
                          aria-expanded={isOpen}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer border border-transparent ${
                            hasActiveChild
                              ? 'text-[var(--text-primary)] bg-[var(--bg-elevated)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                hasActiveChild ? 'text-[#c50212]' : 'text-[var(--text-muted)]'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
                          ) : (
                            <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="mt-1 ml-5 pl-2.5 border-l border-[var(--border-subtle)] space-y-1">
                            {item.children.map((child) => {
                              const childActive = child.activeMatch
                                ? child.activeMatch(location.pathname)
                                : location.pathname === child.to;
                              return (
                                <NavLink
                                  key={child.to}
                                  to={child.to}
                                  onClick={() => onCloseMobile?.()}
                                  className={() =>
                                    `w-full flex items-center px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all ${
                                      childActive
                                        ? 'bg-[#c50212] text-white shadow-sm border border-[#c50212]'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                                    }`
                                  }
                                >
                                  <span className="truncate">{child.label}</span>
                                </NavLink>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => onCloseMobile?.()}
                      className={({ isActive }) =>
                        `w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                          isActive
                            ? 'bg-[#c50212] text-white shadow-sm border border-[#c50212]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-white' : 'text-[var(--text-muted)]'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {item.badge ? (
                            <span
                              className={`ml-2 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-white text-[#c50212]'
                                  : 'bg-red-500 text-white'
                              }`}
                            >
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
        <div className="p-3 border-t border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={adminUser.avatar}
                alt={adminUser.name}
                className="w-8 h-8 rounded-full object-cover object-top border border-red-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {adminUser.name}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {adminUser.shortRole}
                </div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Lock / Sign Out"
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
