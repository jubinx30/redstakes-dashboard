import { Bell, PanelLeft, Search, Sun, Moon, Radio } from 'lucide-react';

export default function Topbar({
  title,
  subtitle,
  theme,
  onToggleTheme,
  unreadCount,
  onOpenInquiries,
  sidebarVisible = true,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  adminUser,
}) {
  return (
    <header className="sticky top-0 z-30 glass-topbar px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={sidebarVisible ? 'Hide Sidebar' : 'Show Sidebar'}
          className="glass-btn glass-btn-secondary p-2 rounded-xl shrink-0"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="w-4 h-4 text-[var(--text-secondary)]" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] truncate">
              {title}
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Radio className="w-3.5 h-3.5" />
              3,200 FPS Dual-Vision
            </span>
          </div>
          {subtitle && (
            <p className="text-sm text-[var(--text-muted)] truncate hidden sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Global Quick Search */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl glass-elevated w-64 lg:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products, orders, bays..."
            className="bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none w-full"
          />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="glass-btn glass-btn-secondary p-2 rounded-xl"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Notifications Bell */}
        <button
          onClick={onOpenInquiries}
          title="Bay & Coach Inquiries"
          className="relative glass-btn glass-btn-secondary p-2 rounded-xl"
        >
          <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#dc2626] text-white text-[11px] font-bold flex items-center justify-center shadow-md">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Admin Chip */}
        <div className="hidden sm:flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-xl glass-elevated">
          <img
            src={adminUser.avatar}
            alt={adminUser.name}
            className="w-8 h-8 rounded-full object-cover border border-red-500/40"
          />
          <div className="text-left leading-tight">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {adminUser.name}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {adminUser.shortRole}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
