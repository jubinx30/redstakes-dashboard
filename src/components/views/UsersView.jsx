import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Trophy,
  Radio,
  User as UserIcon,
  Check,
  Lock,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MapPin,
} from 'lucide-react';
import { SideDrawer } from './SubViews';
import { ROLE_PERMISSIONS } from '../../data/dashboardData';

const ROLE_ORDER = ['All', 'Golfer / Club', 'Studio Owner', 'Coach', 'Admin'];

const ROLE_ICONS = {
  Admin: ShieldCheck,
  Coach: Trophy,
  'Studio Owner': Radio,
  'Golfer / Club': UserIcon,
};

const STATUS_STYLES = {
  Active: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  Pending: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Suspended: 'bg-red-500/15 text-red-600 dark:text-red-400',
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function UsersView({
  users,
  searchQuery = '',
  activeRole,
  onChangeActiveRole,
  onOpenAddUser,
  onUpdateUser,
  onToggleUserStatus,
  onDeleteUser,
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const permissions = ROLE_PERMISSIONS[activeRole] || ROLE_PERMISSIONS.Admin;
  const canManageUsers = permissions.canManageUsers;

  const effectiveSearch = (localSearch || searchQuery).trim().toLowerCase();

  const roleCounts = useMemo(() => {
    const counts = { All: users.length };
    for (const r of ROLE_ORDER.slice(1)) {
      counts[r] = users.filter((u) => u.role === r).length;
    }
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchSearch =
        !effectiveSearch ||
        u.name.toLowerCase().includes(effectiveSearch) ||
        u.handle.toLowerCase().includes(effectiveSearch) ||
        u.email.toLowerCase().includes(effectiveSearch) ||
        u.role.toLowerCase().includes(effectiveSearch) ||
        u.tier.toLowerCase().includes(effectiveSearch) ||
        u.homeStudio.toLowerCase().includes(effectiveSearch) ||
        (u.userCode || '').toLowerCase().includes(effectiveSearch);
      return matchRole && matchStatus && matchSearch;
    });
  }, [users, roleFilter, statusFilter, effectiveSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const paginatedUsers = filteredUsers.slice(startIdx, startIdx + perPage);

  const handleRoleTabClick = (role) => {
    setRoleFilter(role);
    setPage(1);
  };

  const openDrawer = (user, startInEditMode = false) => {
    setOpenMenuId(null);
    setSelectedUser(user);
    setEditForm({ ...user });
    setIsEditing(startInEditMode && canManageUsers);
  };

  const closeDrawer = () => {
    setSelectedUser(null);
    setIsEditing(false);
    setEditForm(null);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm || !canManageUsers) return;
    onUpdateUser(editForm);
    setSelectedUser(editForm);
    setIsEditing(false);
  };

  const handleDelete = (userId) => {
    if (!canManageUsers) return;
    setOpenMenuId(null);
    if (selectedUser?.id === userId) {
      closeDrawer();
    }
    onDeleteUser(userId);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Users &amp; Club Members
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Manage Red Stakes Golf members, swing coaches, studio owners, and role-based access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role-Based Access Switcher */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-elevated text-xs">
            <span className="text-[var(--text-muted)] font-semibold uppercase tracking-wider text-[10px]">
              Viewing Role:
            </span>
            <select
              value={activeRole}
              onChange={(e) => {
                onChangeActiveRole(e.target.value);
                setIsEditing(false);
                setOpenMenuId(null);
              }}
              aria-label="Active viewing role"
              className="bg-transparent font-bold text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              {Object.keys(ROLE_PERMISSIONS).map((r) => (
                <option key={r} value={r} className="bg-[var(--bg-card-solid)]">
                  {r}
                </option>
              ))}
            </select>
          </div>

          {canManageUsers && (
            <button
              type="button"
              onClick={onOpenAddUser}
              className="glass-btn glass-btn-primary px-4 py-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add User
            </button>
          )}
        </div>
      </div>

      {/* Role-Based Access Notice when viewing as non-Admin */}
      {!canManageUsers && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--text-primary)]">
            <Lock className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>{activeRole} Role Scope:</strong> {permissions.description} User creation, role reassignment, and deletion require <strong>Admin</strong> privileges.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeActiveRole('Admin')}
            className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline shrink-0 cursor-pointer"
          >
            Switch to Admin
          </button>
        </div>
      )}

      {/* Role Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {ROLE_ORDER.map((role) => {
          const active = roleFilter === role;
          const label = role === 'All' ? 'All Users' : `${role}s`.replace('ys', 'ies').replace('Club s', 'Club');
          const displayLabel =
            role === 'All'
              ? 'All Users'
              : role === 'Golfer / Club'
              ? 'Golfers / Club'
              : role === 'Studio Owner'
              ? 'Studio Owners'
              : role === 'Coach'
              ? 'Coaches'
              : 'Admins';
          return (
            <button
              key={role}
              type="button"
              onClick={() => handleRoleTabClick(role)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white shadow-sm'
                  : 'glass-elevated text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border-subtle)]'
              }`}
            >
              {displayLabel} ({roleCounts[role] ?? 0})
            </button>
          );
        })}
      </div>

      {/* Main Table Card */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {/* Search & Dropdown Filter Bar */}
        <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, @handle, email, studio, or club tier..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="All" className="bg-[var(--bg-card-solid)]">All Roles</option>
            <option value="Golfer / Club" className="bg-[var(--bg-card-solid)]">Golfers / Club</option>
            <option value="Studio Owner" className="bg-[var(--bg-card-solid)]">Studio Owners</option>
            <option value="Coach" className="bg-[var(--bg-card-solid)]">Coaches</option>
            <option value="Admin" className="bg-[var(--bg-card-solid)]">Admins</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none cursor-pointer"
          >
            <option value="All" className="bg-[var(--bg-card-solid)]">All Statuses</option>
            <option value="Active" className="bg-[var(--bg-card-solid)]">Active</option>
            <option value="Pending" className="bg-[var(--bg-card-solid)]">Pending</option>
            <option value="Suspended" className="bg-[var(--bg-card-solid)]">Suspended</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
                <th className="py-3.5 px-4">GOLFER / MEMBER</th>
                <th className="py-3.5 px-4">ROLE &amp; ACCESS</th>
                <th className="py-3.5 px-4">CLUB TIER / HARDWARE</th>
                <th className="py-3.5 px-4">HOME STUDIO &amp; HCP</th>
                <th className="py-3.5 px-4">SHOTS &amp; JOINED</th>
                <th className="py-3.5 px-4">STATUS</th>
                <th className="py-3.5 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[var(--text-muted)]">
                    No Red Stakes members match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => {
                  const RoleIcon = ROLE_ICONS[user.role] || UserIcon;
                  const roleMeta = ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS['Golfer / Club'];
                  const statusStyle = STATUS_STYLES[user.status] || STATUS_STYLES.Active;

                  return (
                    <tr
                      key={user.id}
                      onClick={() => openDrawer(user, false)}
                      className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      {/* Golfer / Member */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-9 h-9 rounded-full bg-slate-900/10 dark:bg-white/10 border border-[var(--border-subtle)] flex items-center justify-center text-xs font-bold text-[var(--text-primary)] shrink-0">
                            {getInitials(user.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--text-primary)] truncate">
                              {user.name}
                            </div>
                            <div className="text-xs text-[var(--text-muted)] truncate">
                              {user.handle} • {user.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role & Access */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${roleMeta.badgeClass}`}
                        >
                          <RoleIcon className="w-3.5 h-3.5" />
                          {user.role}
                        </span>
                      </td>

                      {/* Club Tier / Hardware */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {user.tier}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] font-mono-tech">
                          {user.userCode || user.id.toUpperCase()}
                          {user.lifetimeSoftware ? ' • Lifetime SW' : ''}
                        </div>
                      </td>

                      {/* Home Studio & HCP */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <span>{user.homeStudio}</span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)] font-mono-tech mt-0.5">
                          HCP {user.handicap}
                        </div>
                      </td>

                      {/* Shots & Joined */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono-tech font-semibold text-[var(--text-primary)]">
                          {user.totalShots} shots
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">{user.joinedDate}</div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {user.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId((cur) => (cur === user.id ? null : user.id))
                            }
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            aria-label={`Actions for ${user.name}`}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openMenuId === user.id && (
                            <>
                              <div
                                className="fixed inset-0 z-20"
                                onClick={() => setOpenMenuId(null)}
                              />
                              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[var(--bg-card-solid)] border border-[var(--border-subtle)] shadow-xl z-30 py-1.5 text-left">
                                <button
                                  type="button"
                                  onClick={() => openDrawer(user, false)}
                                  className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                  View Dossier
                                </button>

                                {canManageUsers && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openDrawer(user, true)}
                                      className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                                    >
                                      <Pencil className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                      Edit User &amp; Role
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        onToggleUserStatus(user.id);
                                      }}
                                      className="w-full px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                                    >
                                      <ShieldAlert className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                      {user.status === 'Active' ? 'Suspend User' : 'Activate User'}
                                    </button>
                                    <div className="my-1 border-t border-[var(--border-subtle)]" />
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(user.id)}
                                      className="w-full px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10 flex items-center gap-2.5 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Remove User
                                    </button>
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-[var(--text-primary)]">
                {filteredUsers.length === 0 ? 0 : startIdx + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-[var(--text-primary)]">
                {Math.min(startIdx + perPage, filteredUsers.length)}
              </strong>{' '}
              of <strong className="text-[var(--text-primary)]">{filteredUsers.length}</strong>{' '}
              results
            </span>
            <div className="flex items-center gap-1.5">
              <span>Per page:</span>
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="px-2 py-1 rounded-lg glass-elevated text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value={5} className="bg-[var(--bg-card-solid)]">5</option>
                <option value={10} className="bg-[var(--bg-card-solid)]">10</option>
                <option value={20} className="bg-[var(--bg-card-solid)]">20</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={safePage === 1}
              className="p-1.5 rounded-lg glass-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="First page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="p-1.5 rounded-lg glass-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold">
              {safePage}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="p-1.5 rounded-lg glass-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={safePage === totalPages}
              className="p-1.5 rounded-lg glass-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Last page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Slide-Over Drawer for Member Inspection & Role Editing */}
      {selectedUser && (
        <SideDrawer
          badge={isEditing ? 'EDIT USER & ROLE' : selectedUser.userCode || 'RSG MEMBER'}
          subtitleBadge={`${selectedUser.role} • ${selectedUser.status}`}
          title={isEditing ? `Edit ${selectedUser.name}` : selectedUser.name}
          subtitle={
            isEditing
              ? `Update Red Stakes profile, studio assignment & role permissions`
              : `${selectedUser.handle} • ${selectedUser.email}`
          }
          onClose={closeDrawer}
          footer={
            !isEditing || !editForm ? (
              <>
                <button
                  key="close-user-btn"
                  type="button"
                  onClick={closeDrawer}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Close
                </button>
                {canManageUsers && (
                  <button
                    key="edit-user-btn"
                    type="button"
                    onClick={() => {
                      setEditForm({ ...selectedUser });
                      setIsEditing(true);
                    }}
                    className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit User &amp; Role
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  key="cancel-edit-user-btn"
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  key="save-user-btn"
                  type="submit"
                  form="edit-user-form"
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </>
            )
          }
        >
          {!isEditing || !editForm ? (
            <>
              {/* Role Permissions Scope Card */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                    ROLE PERMISSIONS SCOPE
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      (ROLE_PERMISSIONS[selectedUser.role] || ROLE_PERMISSIONS['Golfer / Club'])
                        .badgeClass
                    }`}
                  >
                    {selectedUser.role}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {(ROLE_PERMISSIONS[selectedUser.role] || ROLE_PERMISSIONS['Golfer / Club']).description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(ROLE_PERMISSIONS[selectedUser.role] || ROLE_PERMISSIONS['Golfer / Club']).capabilities.map(
                    (cap) => (
                      <span
                        key={cap}
                        className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-[11px] font-medium text-[var(--text-primary)]"
                      >
                        {cap}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Golfer & Studio Dossier */}
              <div className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                <div className="px-4 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
                    GOLFER &amp; STUDIO DOSSIER
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      STATUS_STYLES[selectedUser.status] || STATUS_STYLES.Active
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {selectedUser.status}
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-subtle)] text-sm">
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      CLUB TIER / HARDWARE
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] text-right">
                      {selectedUser.tier}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      HOME STUDIO / BAY
                    </span>
                    <span className="font-medium text-[var(--text-primary)] text-right">
                      {selectedUser.homeStudio}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      HANDICAP INDEX
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--text-primary)]">
                      {selectedUser.handicap}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      SHOTS TRACKED
                    </span>
                    <span className="font-mono-tech font-semibold text-[var(--text-primary)]">
                      {selectedUser.totalShots}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      LIFETIME SOFTWARE
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {selectedUser.lifetimeSoftware ? 'Included' : 'Standard'}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      BAG SUMMARY
                    </span>
                    <span className="text-[var(--text-secondary)] text-right">
                      {selectedUser.bagSummary}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-muted)] font-semibold uppercase text-xs">
                      MEMBER SINCE
                    </span>
                    <span className="font-mono-tech text-[var(--text-primary)]">
                      {selectedUser.joinedDate}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <form id="edit-user-form" onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    RSG Handle
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.handle}
                    onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Assigned Role
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none cursor-pointer"
                  >
                    {Object.keys(ROLE_PERMISSIONS).map((r) => (
                      <option key={r} value={r} className="bg-[var(--bg-card-solid)]">
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Account Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none cursor-pointer"
                  >
                    <option value="Active" className="bg-[var(--bg-card-solid)]">Active</option>
                    <option value="Pending" className="bg-[var(--bg-card-solid)]">Pending</option>
                    <option value="Suspended" className="bg-[var(--bg-card-solid)]">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Club Tier / Hardware
                  </label>
                  <input
                    type="text"
                    value={editForm.tier}
                    onChange={(e) => setEditForm({ ...editForm, tier: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Handicap Index
                  </label>
                  <input
                    type="text"
                    value={editForm.handicap}
                    onChange={(e) => setEditForm({ ...editForm, handicap: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Home Studio / Bay
                </label>
                <input
                  type="text"
                  value={editForm.homeStudio}
                  onChange={(e) => setEditForm({ ...editForm, homeStudio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Bag Summary
                </label>
                <input
                  type="text"
                  value={editForm.bagSummary}
                  onChange={(e) => setEditForm({ ...editForm, bagSummary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(editForm.lifetimeSoftware)}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lifetimeSoftware: e.target.checked })
                  }
                  className="rounded border-[var(--border-strong)]"
                />
                Include RSG Club Lifetime Software Access
              </label>
            </form>
          )}
        </SideDrawer>
      )}
    </div>
  );
}
