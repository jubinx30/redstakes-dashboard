import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminProfileView({ adminUser, onUpdateAdminUser }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: adminUser.name,
    email: adminUser.email,
    phone: adminUser.phone || '(810) 555-0142',
    shortRole: adminUser.shortRole,
    staffTitle: adminUser.staffTitle || 'RSG Founder & Pro Studio Director',
    authKey: adminUser.authKey || 'RSG-AUTH-0412-SEC',
    studio: adminUser.studio,
    commissionedDate: adminUser.commissionedDate || 'January 15, 2024',
  });

  const staffId = adminUser.staffId || 'STAFF-0412';

  const handleCopyStaffId = () => {
    navigator.clipboard?.writeText(staffId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAdminUser({ ...adminUser, avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    onUpdateAdminUser({ ...adminUser, avatar: '' });
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateAdminUser({
      ...adminUser,
      name: form.name.trim() || adminUser.name,
      email: form.email.trim() || adminUser.email,
      phone: form.phone.trim() || '(810) 555-0142',
      shortRole: form.shortRole.trim() || adminUser.shortRole,
      staffTitle: form.staffTitle.trim() || 'RSG Founder & Pro Studio Director',
      studio: form.studio.trim() || adminUser.studio,
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setForm({
      name: adminUser.name,
      email: adminUser.email,
      phone: adminUser.phone || '(810) 555-0142',
      shortRole: adminUser.shortRole,
      staffTitle: adminUser.staffTitle || 'RSG Founder & Pro Studio Director',
      authKey: adminUser.authKey || 'RSG-AUTH-0412-SEC',
      studio: adminUser.studio,
      commissionedDate: adminUser.commissionedDate || 'January 15, 2024',
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => navigate('/users')}
            className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-xs sm:text-sm rounded-full"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Users
          </button>

          <nav className="flex items-center gap-2 text-[var(--text-muted)]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <span>&rsaquo;</span>
            <button
              type="button"
              onClick={() => navigate('/users')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Users
            </button>
            <span>&rsaquo;</span>
            <span className="font-semibold text-[var(--text-primary)]">
              Administrative Staff Profile
            </span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => (isEditing ? handleCancelEdit() : setIsEditing(true))}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm"
        >
          {isEditing ? (
            <>
              <X className="w-4 h-4" />
              Cancel Edit
            </>
          ) : (
            <>
              <Pencil className="w-4 h-4" />
              Edit Profile
            </>
          )}
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Clickable Avatar */}
          <button
            type="button"
            onClick={() => setPhotoModalOpen(true)}
            title="Click to enlarge or change photo"
            className="relative group rounded-full shrink-0 cursor-pointer focus:outline-none"
          >
            {adminUser.avatar ? (
              <img
                src={adminUser.avatar}
                alt={adminUser.name}
                className="w-16 h-16 rounded-full object-cover object-top border-2 border-red-500/40 group-hover:border-red-500 transition-colors"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-red-600/15 border-2 border-red-500/40 group-hover:border-red-500 flex items-center justify-center text-lg font-bold text-red-500 transition-colors">
                {adminUser.initials || 'AR'}
              </div>
            )}
            <span className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </span>
          </button>

          {/* Name, Status, Photo Actions & Metadata */}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                {adminUser.name}
              </h2>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="glass-btn glass-btn-secondary px-3 py-1 text-xs"
              >
                <Camera className="w-3.5 h-3.5" />
                Change Photo
              </button>

              {adminUser.avatar && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-xs font-semibold text-red-500 hover:underline px-1.5 py-1 cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 font-mono-tech">
                <span className="font-semibold text-[var(--text-secondary)]">STAFF ID:</span>
                <span>{staffId}</span>
                <button
                  type="button"
                  onClick={handleCopyStaffId}
                  title="Copy Staff ID"
                  className="p-0.5 rounded hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{adminUser.email}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 font-mono-tech">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{adminUser.phone || '(810) 555-0142'}</span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{adminUser.studio}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Sub-nav Tab */}
        <div className="px-5 sm:px-6 border-t border-[var(--border-subtle)] flex items-center gap-6">
          <div className="py-3 text-sm font-semibold text-[var(--text-primary)] border-b-2 border-[var(--text-primary)]">
            Overview &amp; Credentials
          </div>
        </div>
      </div>

      {/* Official Administrative Credentials Card */}
      <form onSubmit={handleSave} className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            OFFICIAL ADMINISTRATIVE CREDENTIALS
          </h3>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Edit
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="glass-btn glass-btn-secondary px-3 py-1 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="glass-btn glass-btn-primary px-3 py-1 text-xs"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8">
          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Full Name</div>
            {isEditing ? (
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {adminUser.name}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Work Email Address</div>
            {isEditing ? (
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {adminUser.email}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">
              Direct Extension / Secure Phone
            </div>
            {isEditing ? (
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold font-mono-tech text-[var(--text-primary)]">
                {adminUser.phone || '(810) 555-0142'}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Administrative Role</div>
            {isEditing ? (
              <input
                type="text"
                value={form.shortRole}
                onChange={(e) => setForm({ ...form, shortRole: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold text-red-500">
                {adminUser.shortRole}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Official Staff Title</div>
            {isEditing ? (
              <input
                type="text"
                value={form.staffTitle}
                onChange={(e) => setForm({ ...form, staffTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {adminUser.staffTitle || 'RSG Founder & Pro Studio Director'}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">
              System Authorization Key
            </div>
            <div className="text-sm font-semibold font-mono-tech text-[var(--text-primary)]">
              {form.authKey}
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">
              Primary Operating Facility
            </div>
            {isEditing ? (
              <input
                type="text"
                value={form.studio}
                onChange={(e) => setForm({ ...form, studio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            ) : (
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {adminUser.studio}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">
              Account Commissioning Date
            </div>
            <div className="text-sm font-semibold font-mono-tech text-[var(--text-primary)]">
              {form.commissionedDate}
            </div>
          </div>
        </div>
      </form>

      {/* Enlarged Profile Photo Modal */}
      {photoModalOpen && (
        <div
          onClick={() => setPhotoModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[var(--bg-card-solid)] border border-[var(--border-strong)] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {adminUser.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">{adminUser.shortRole}</p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                aria-label="Close photo preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center gap-5">
              {adminUser.avatar ? (
                <img
                  src={adminUser.avatar}
                  alt={adminUser.name}
                  className="w-56 h-56 rounded-2xl object-cover object-top border border-[var(--border-strong)] shadow-lg"
                />
              ) : (
                <div className="w-56 h-56 rounded-2xl bg-red-600/15 border border-red-500/30 flex items-center justify-center text-4xl font-bold text-red-500">
                  {adminUser.initials || 'AR'}
                </div>
              )}

              <div className="flex items-center gap-2.5 w-full justify-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="glass-btn glass-btn-primary px-4 py-2 text-sm"
                >
                  <Camera className="w-4 h-4" />
                  Change Photo
                </button>
                {adminUser.avatar && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="glass-btn glass-btn-secondary px-4 py-2 text-sm text-red-500"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
