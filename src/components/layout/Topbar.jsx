import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  PanelLeft,
  Search,
  Sun,
  Moon,
  ChevronDown,
  ShieldCheck,
  Building2,
  LogOut,
  X,
  Mail,
  MapPin,
} from 'lucide-react';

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
  onSignOut,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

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
            
          </div>
        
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

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="hidden sm:flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <img
              src={adminUser.avatar}
              alt={adminUser.name}
              className="w-8 h-8 rounded-full object-cover object-top border border-red-500/40"
            />
            <div className="text-left leading-tight">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {adminUser.name}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {adminUser.shortRole}
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-[var(--bg-card-solid)] border border-[var(--border-strong)] shadow-2xl overflow-hidden z-50"
            >
              {/* Header */}
              <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
                <img
                  src={adminUser.avatar}
                  alt={adminUser.name}
                  className="w-12 h-12 rounded-full object-cover object-top border border-amber-500/40 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {adminUser.name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate">
                    {adminUser.email}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{adminUser.shortRole}</span>
                  </div>
                </div>
              </div>

              {/* Actions & Location */}
              <div className="py-2 px-2 border-b border-[var(--border-subtle)] space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setProfileModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer text-left"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>View Admin Profile</span>
                </button>

                <div className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-muted)]">
                  <Building2 className="w-4 h-4 text-amber-500/80 shrink-0" />
                  <span className="truncate">{adminUser.studio}</span>
                </div>
              </div>

              {/* Sign Out */}
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Admin Profile Modal */}
      {profileModalOpen && (
        <div
          onClick={() => setProfileModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[var(--bg-card-solid)] border border-[var(--border-strong)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Admin Profile
              </h2>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={adminUser.avatar}
                  alt={adminUser.name}
                  className="w-16 h-16 rounded-full object-cover object-top border-2 border-amber-500/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-lg font-bold text-[var(--text-primary)]">
                    {adminUser.name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {adminUser.role}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                    <span>{adminUser.shortRole}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)] text-sm">
                <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  <span>{adminUser.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                  <MapPin className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  <span>{adminUser.studio}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
