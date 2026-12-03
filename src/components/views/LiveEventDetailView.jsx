import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Trophy,
  Users,
  Clock,
  DollarSign,
  MapPin,
  Wind,
  Flag,
  Target,
  ShieldCheck,
  Search,
  Plus,
  Download,
  Activity,
  Pause,
  Play,
  CheckCircle2,
  X,
} from 'lucide-react';

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function LiveEventDetailView({ events, onUpdateEvent }) {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const event = useMemo(
    () => events.find((ev) => ev.id === eventId),
    [events, eventId]
  );

  const [activeTab, setActiveTab] = useState('leaderboard');
  const [playerSearch, setPlayerSearch] = useState('');
  const [leaderboardFilter, setLeaderboardFilter] = useState('all'); // 'all' | 'money' | 'top3'
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Submit Score / Shot form
  const [subPlayerName, setSubPlayerName] = useState('');
  const [subStudio, setSubStudio] = useState('Bay 01 • Detroit Metro');
  const [subMetric, setSubMetric] = useState('');
  const [subSecondary, setSubSecondary] = useState('');

  if (!event) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto">
          <Trophy className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Event Not Found
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            This live event may have been removed or is no longer active.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/rsg-club/live-events')}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Live Events
        </button>
      </div>
    );
  }

  const isCtp =
    event.formatType === 'ctp' ||
    event.title.toLowerCase().includes('ctp') ||
    event.title.toLowerCase().includes('closest');

  const leaderboard = event.leaderboard || [
    {
      rank: 1,
      name: 'Clubhouse Leader',
      avatar: 'CL',
      studio: 'Bay 01 • RSG Studio',
      metric: event.lead || 'E',
      secondary: 'Verified Launch Telemetry',
      thru: isCtp ? undefined : 'F',
      attempts: isCtp ? 1 : undefined,
      prize: event.prizePool || '$1,000',
      verified: true,
    },
  ];

  const conditions = event.conditions || {
    wind: '8 mph Calm',
    greenSpeed: '11.2 Stimp',
    pinLocation: 'Tournament Pin',
    teeBox: 'Championship',
  };

  const payouts = event.payouts || [
    { place: '1st Place', share: '60%', amount: event.prizePool || '$1,000' },
    { place: '2nd Place', share: '25%', amount: '—' },
    { place: '3rd Place', share: '15%', amount: '—' },
  ];

  const rules = event.rules || [
    'All rounds must be played on an RSG-verified simulator bay or launch monitor.',
    'High-speed ball & club telemetry is automatically synced to the RSG Cloud.',
    'Ties are resolved by earliest verified submission timestamp.',
  ];

  const recentActivity = event.recentActivity || [
    {
      id: 'act-default',
      player: leaderboard[0]?.name || 'Leader',
      action: `Set current lead at ${event.lead}`,
      bay: leaderboard[0]?.studio || 'RSG Studio Bay',
      time: 'Just now',
    },
  ];

  const q = playerSearch.trim().toLowerCase();
  const filteredLeaderboard = leaderboard.filter((row) => {
    const matchesQuery =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.studio.toLowerCase().includes(q) ||
      row.metric.toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (leaderboardFilter === 'top3') return row.rank <= 3;
    if (leaderboardFilter === 'money') return row.prize && row.prize !== '—';
    return true;
  });

  const handleToggleStatus = () => {
    const nextStatus = event.status === 'Paused' ? 'Live' : 'Paused';
    onUpdateEvent({ ...event, status: nextStatus });
  };

  const handleExportCsv = () => {
    const headers = isCtp
      ? ['Rank', 'Player', 'Studio/Bay', 'Distance', 'Telemetry', 'Attempts', 'Prize']
      : ['Rank', 'Player', 'Studio/Bay', 'Score', 'Accuracy', 'Thru', 'Prize'];
    const rows = leaderboard.map((r) => [
      r.rank,
      `"${r.name}"`,
      `"${r.studio}"`,
      `"${r.metric}"`,
      `"${r.secondary || ''}"`,
      isCtp ? r.attempts ?? 1 : r.thru ?? 'F',
      `"${r.prize || '—'}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.id}-leaderboard.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitEntry = (e) => {
    e.preventDefault();
    if (!subPlayerName.trim() || !subMetric.trim()) return;

    const nextRank = leaderboard.length + 1;
    const newEntry = {
      rank: nextRank,
      name: subPlayerName.trim(),
      avatar: getInitials(subPlayerName.trim()),
      studio: subStudio.trim() || 'Bay 01 • RSG Studio',
      metric: subMetric.trim(),
      secondary:
        subSecondary.trim() ||
        (isCtp ? '168 yds • 6,150 rpm' : '12/18 GIR • 72% FW'),
      attempts: isCtp ? 1 : undefined,
      thru: isCtp ? undefined : 'F',
      prize: '—',
      verified: true,
    };

    const newActivity = {
      id: `act-${Date.now()}`,
      player: newEntry.name,
      action: isCtp
        ? `Posted ${newEntry.metric} on ${event.course}`
        : `Signed ${newEntry.metric} scorecard`,
      bay: newEntry.studio,
      time: 'Just now',
    };

    onUpdateEvent({
      ...event,
      players: (Number(event.players) || 0) + 1,
      leaderboard: [...leaderboard, newEntry],
      recentActivity: [newActivity, ...recentActivity],
    });

    setSubPlayerName('');
    setSubMetric('');
    setSubSecondary('');
    setShowSubmitModal(false);
  };

  const statusIsLive = event.status === 'Live' || event.status === 'Open';

  return (
    <div className="space-y-5">
      {/* Top Action & Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/rsg-club/live-events')}
          className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Live Events
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleStatus}
            className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            {statusIsLive ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-500" />
                Pause Event
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-500" />
                Resume Event
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export Leaderboard
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="glass-btn glass-btn-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            {isCtp ? 'Record Shot' : 'Submit Scorecard'}
          </button>
        </div>
      </div>

      {/* Event Hero Card */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                  statusIsLive
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    statusIsLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                {event.status || 'Live'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {isCtp ? 'Closest to the Pin' : 'Stroke Play'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                {event.meta}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
              {event.title}
            </h1>

            <p className="text-sm text-[var(--text-muted)] flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                {event.course}
              </span>
              <span>•</span>
              <span>{event.holeInfo || event.meta}</span>
            </p>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-red-500" />
              Current Lead
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {event.lead}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
              Leader: {leaderboard[0]?.name || '—'}
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-500" />
              Active Players
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {event.players}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Verified RSG entries
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-amber-500" />
              Prize Pool
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-amber-600 dark:text-amber-400 mt-1">
              {event.prizePool}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
              {event.entryFee || 'RSG Club Live Stakes'}
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              Time Remaining
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {event.timeRemaining}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Window closes automatically
            </div>
          </div>
        </div>
      </div>

      {/* Feature Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-xl glass-elevated gap-1">
        {[
          { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          { id: 'conditions', label: 'Course & Conditions', icon: Wind },
          { id: 'payouts', label: 'Prizes & Payouts', icon: DollarSign },
          { id: 'rules', label: 'Rules & Live Feed', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LEADERBOARD */}
      {activeTab === 'leaderboard' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Live Tournament Leaderboard ({filteredLeaderboard.length})
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Real-time verified standings across all RSG Studio bays &amp; home simulators
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  placeholder="Search player or bay..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl glass-elevated text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>

              <div className="inline-flex items-center p-0.5 rounded-lg glass-elevated text-xs">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'top3', label: 'Top 3' },
                  { id: 'money', label: 'In the Money' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLeaderboardFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      leaderboardFilter === f.id
                        ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-3 px-4">POS</th>
                  <th className="py-3 px-4">PLAYER</th>
                  <th className="py-3 px-4">STUDIO / BAY</th>
                  <th className="py-3 px-4">{isCtp ? 'DISTANCE' : 'SCORE'}</th>
                  <th className="py-3 px-4">TELEMETRY</th>
                  <th className="py-3 px-4">{isCtp ? 'ATTEMPTS' : 'THRU'}</th>
                  <th className="py-3 px-4">PAYOUT</th>
                  <th className="py-3 px-4 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {filteredLeaderboard.map((row) => {
                  const rankBadgeClass =
                    row.rank === 1
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      : row.rank === 2
                      ? 'bg-slate-400/20 text-slate-600 dark:text-slate-300 border-slate-400/30'
                      : row.rank === 3
                      ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border-subtle)]';

                  return (
                    <tr
                      key={`${row.rank}-${row.name}`}
                      className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold font-mono-tech border ${rankBadgeClass}`}
                        >
                          {row.rank}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-red-600/15 border border-red-500/25 flex items-center justify-center text-xs font-bold text-red-600 dark:text-red-400">
                            {row.avatar}
                          </div>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {row.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {row.studio}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {row.metric}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono-tech text-[var(--text-muted)] whitespace-nowrap">
                        {row.secondary || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-secondary)] whitespace-nowrap">
                        {isCtp ? row.attempts ?? 1 : row.thru ?? 'F'}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                        {row.prize || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COURSE & CONDITIONS */}
      {activeTab === 'conditions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Course &amp; Setup Specifications
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="glass-elevated rounded-xl p-3.5">
                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  Course
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-1">
                  {event.course}
                </div>
              </div>
              <div className="glass-elevated rounded-xl p-3.5">
                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 text-amber-500" />
                  Hole / Format
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-1">
                  {event.holeInfo || event.meta}
                </div>
              </div>
              <div className="glass-elevated rounded-xl p-3.5">
                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-blue-500" />
                  Wind Conditions
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-1">
                  {conditions.wind}
                </div>
              </div>
              <div className="glass-elevated rounded-xl p-3.5">
                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-500" />
                  Green Speed
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)] mt-1">
                  {conditions.greenSpeed}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Pin &amp; Tee Configuration
            </h3>
            <div className="space-y-3">
              <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)]">Pin Placement</span>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {conditions.pinLocation}
                </span>
              </div>
              <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)]">Tee Box</span>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {conditions.teeBox}
                </span>
              </div>
              <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)]">LiDAR Telemetry</span>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  4K Laser Mapped • Active
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRIZES & PAYOUTS */}
      {activeTab === 'payouts' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Prize Pool Distribution ({event.prizePool})
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {event.entryFee || 'RSG Club Live Stakes'} • Automated settlement upon event close
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-3 px-5">FINISHING POSITION</th>
                  <th className="py-3 px-5">POOL SHARE</th>
                  <th className="py-3 px-5 text-right">PAYOUT AMOUNT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {payouts.map((p) => (
                  <tr key={p.place} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">
                      {p.place}
                    </td>
                    <td className="py-3.5 px-5 font-mono-tech text-[var(--text-secondary)]">
                      {p.share}
                    </td>
                    <td className="py-3.5 px-5 font-mono-tech font-bold text-amber-600 dark:text-amber-400 text-right">
                      {p.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: RULES & LIVE FEED */}
      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Tournament Rules &amp; Verification
            </h3>
            <ul className="space-y-2.5">
              {rules.map((rule, idx) => (
                <li
                  key={idx}
                  className="glass-elevated rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Live Bay Activity Feed
            </h3>
            <div className="space-y-2.5">
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="glass-elevated rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.player}{' '}
                      <span className="font-normal text-[var(--text-secondary)]">
                        — {item.action}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {item.bay}
                    </div>
                  </div>
                  <span className="text-xs font-mono-tech text-[var(--text-muted)] shrink-0">
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Submit Score / Shot Modal */}
      {showSubmitModal &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="glass-card rounded-2xl w-full max-w-md p-5 space-y-4 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {isCtp ? 'Record Verified Shot' : 'Submit Event Scorecard'}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {event.title} • {event.course}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitEntry} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Player Name
                  </label>
                  <input
                    type="text"
                    required
                    value={subPlayerName}
                    onChange={(e) => setSubPlayerName(e.target.value)}
                    placeholder="e.g. Jordan Blake"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Studio / Bay
                  </label>
                  <input
                    type="text"
                    value={subStudio}
                    onChange={(e) => setSubStudio(e.target.value)}
                    placeholder="e.g. Bay 01 • Detroit Metro"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    {isCtp ? 'Distance to Pin' : 'Score (e.g. -4 (68))'}
                  </label>
                  <input
                    type="text"
                    required
                    value={subMetric}
                    onChange={(e) => setSubMetric(e.target.value)}
                    placeholder={isCtp ? 'e.g. 2 ft 6 in' : 'e.g. -4 (68)'}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Telemetry / Accuracy (Optional)
                  </label>
                  <input
                    type="text"
                    value={subSecondary}
                    onChange={(e) => setSubSecondary(e.target.value)}
                    placeholder={
                      isCtp ? 'e.g. 168 yds • 6,200 rpm' : 'e.g. 13/18 GIR • 75% FW'
                    }
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="glass-btn glass-btn-secondary px-4 py-2 text-xs sm:text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="glass-btn glass-btn-primary px-4 py-2 text-xs sm:text-sm"
                  >
                    Submit to Leaderboard
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
