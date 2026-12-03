import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';

export default function SignInView({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleAutoFill = () => {
    setEmail('admin@rsg.com');
    setPassword('Admin@123');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignIn(email.trim());
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      {/* Left Sign-In Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-[var(--bg-canvas)]">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="flex flex-col items-center text-center mb-6 lg:hidden">
            <img
              src="/images/rsg_logo.png"
              alt="Red Stakes Golf"
              className="h-10 w-auto object-contain invert mix-blend-screen light:invert-0 light:mix-blend-multiply"
            />
          </div>

          <div className="text-center mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Admin Console Sign In
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1.5">
              Authorized personnel only. Access is monitored and logged.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rsg.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl glass-elevated text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-red-500/60"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {}}
                  className="text-xs font-semibold text-red-500 hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl glass-elevated text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-red-500/60"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-btn glass-btn-primary py-3 text-sm font-semibold mt-2"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-col items-center gap-2.5">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Administrators Only
            </span>
            <button
              type="button"
              onClick={handleAutoFill}
              className="glass-btn glass-btn-secondary !rounded-full px-4 py-1.5 text-xs font-medium"
            >
              Auto-Fill Credentials
            </button>
          </div>

          <div className="mt-6 text-center space-y-2">
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              This system is for authorized Red Stakes Golf personnel only.
              <br />
              Unauthorized access is prohibited and may be subject to legal action.
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Detroit Metro Club • <span className="font-semibold text-red-500">RSG Founder #0412</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right Branded Video Panel */}
      <div className="relative hidden lg:flex flex-col justify-end p-10 xl:p-14 overflow-hidden text-white bg-[#0b101b]">
        <video
          src="/video/signin-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Dark readability gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25" />

        {/* Bottom-left Brand Info */}
        <div className="relative z-10 max-w-md space-y-5">
          <img
            src="/images/rsg_logo.png"
            alt="Red Stakes Golf"
            className="h-11 w-auto object-contain invert mix-blend-screen"
          />

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Red Stakes <span className="text-red-500">Golf</span>
            </h1>
            <p className="text-sm text-slate-200 mt-1">
              Pro Studio &amp; Telemetry Admin Console
            </p>
          </div>

          <ul className="space-y-2.5 pt-2 text-sm text-slate-100">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Secure Role-Based Access</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>3,200 FPS Dual-Vision Bay Telemetry</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>End-to-End Encrypted Sessions</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
