import { useState } from 'react';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function SignInView({ onSignIn }) {
  const [email, setEmail] = useState('alex.reed@redstakesgolf.com');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignIn();
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4"
      style={{
        background:
          'radial-gradient(circle at 20% 20%, rgba(220, 38, 38, 0.18) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.12) 0%, transparent 45%), #111620',
      }}
    >
      <div className="w-full max-w-md glass-card rounded-3xl p-7 sm:p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="bg-white rounded-2xl px-4 py-2 shadow-sm border border-slate-200/80 mb-3 flex items-center justify-center">
            <img
              src="/images/rsg_logo.png"
              alt="Red Stakes Golf"
              className="h-[45px] w-auto object-contain"
            />
          </div>
          <h1 className="font-display font-extrabold text-2xl tracking-wide text-[var(--text-primary)]">
            RED STAKES GOLF
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Pro Studio &amp; Telemetry Admin Console
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none focus:border-red-500/60"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1.5">
              Passcode
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none focus:border-red-500/60"
                required
              />
              <Lock className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full glass-btn glass-btn-primary py-3 text-base mt-2"
          >
            Enter Admin Console
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Detroit Metro Club • RSG Founder #0412</span>
        </div>
      </div>
    </div>
  );
}
