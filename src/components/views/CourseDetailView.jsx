import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Trophy,
  Flag,
  Target,
  Activity,
  Search,
  Plus,
  Download,
  Pause,
  Play,
  ShieldCheck,
  Compass,
  Layers,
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

export default function CourseDetailView({ courses, events = [], onUpdateCourse }) {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const course = useMemo(
    () => courses.find((c) => c.id === courseId),
    [courses, courseId]
  );

  const [activeTab, setActiveTab] = useState('leaderboard');
  const [playerSearch, setPlayerSearch] = useState('');
  const [selectedTeeIdx, setSelectedTeeIdx] = useState(0);
  const [showLogRoundModal, setShowLogRoundModal] = useState(false);

  // Log Round Form
  const [roundPlayer, setRoundPlayer] = useState('');
  const [roundStudio, setRoundStudio] = useState('Bay 01 • Detroit Metro');
  const [roundScore, setRoundScore] = useState('');
  const [roundTee, setRoundTee] = useState('');

  if (!course) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
          <MapPin className="w-6 h-6 text-red-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Course Not Found
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            This virtual course may have been removed from the RSG Club catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/rsg-club/featured-courses')}
          className="glass-btn glass-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Featured Courses
        </button>
      </div>
    );
  }

  const teeBoxes = course.teeBoxes || [
    { name: 'Championship', yardage: course.yardage, rating: course.rating || '72.0 / 130' },
  ];
  const activeTee = teeBoxes[selectedTeeIdx] || teeBoxes[0];

  const signatureHoles = course.signatureHoles || [
    { hole: 1, par: 4, yards: 410, hcp: 7, note: 'Opening fairway test' },
    { hole: 9, par: 4, yards: 435, hcp: 3, note: 'Approach over front bunker' },
    { hole: 18, par: 5, yards: 540, hcp: 1, note: 'Signature finishing hole' },
  ];

  const leaderboard = course.leaderboard || [
    {
      rank: 1,
      name: course.recordHolder || 'Clubhouse Leader',
      avatar: getInitials(course.recordHolder || 'Clubhouse Leader'),
      studio: 'Bay 01 • RSG Studio',
      score: course.courseRecord || 'E (72)',
      tee: activeTee.name,
      date: 'Recent',
    },
  ];

  const linkedEvents = events.filter(
    (ev) => ev.course.toLowerCase() === course.name.toLowerCase()
  );

  const q = playerSearch.trim().toLowerCase();
  const filteredLeaderboard = leaderboard.filter(
    (row) =>
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.studio.toLowerCase().includes(q) ||
      row.tee.toLowerCase().includes(q)
  );

  const isActive = (course.status || 'Active') === 'Active';

  const handleToggleStatus = () => {
    onUpdateCourse({
      ...course,
      status: isActive ? 'Maintenance' : 'Active',
    });
  };

  const handleExportCsv = () => {
    const headers = ['Rank', 'Player', 'Studio/Bay', 'Score', 'Tee Box', 'Date'];
    const rows = leaderboard.map((r) => [
      r.rank,
      `"${r.name}"`,
      `"${r.studio}"`,
      `"${r.score}"`,
      `"${r.tee}"`,
      `"${r.date}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${course.id}-leaderboard.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLogRound = (e) => {
    e.preventDefault();
    if (!roundPlayer.trim() || !roundScore.trim()) return;
    const nextEntry = {
      rank: leaderboard.length + 1,
      name: roundPlayer.trim(),
      avatar: getInitials(roundPlayer.trim()),
      studio: roundStudio.trim() || 'Bay 01 • RSG Studio',
      score: roundScore.trim(),
      tee: roundTee || activeTee.name,
      date: 'Just now',
    };
    onUpdateCourse({
      ...course,
      plays: (Number(course.plays) || 0) + 1,
      leaderboard: [...leaderboard, nextEntry],
    });
    setRoundPlayer('');
    setRoundScore('');
    setShowLogRoundModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/rsg-club/featured-courses')}
          className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Featured Courses
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleStatus}
            className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            {isActive ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-500" />
                Set Maintenance
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-500" />
                Set Active
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export Standings
          </button>

          <button
            type="button"
            onClick={() => {
              setRoundTee(activeTee.name);
              setShowLogRoundModal(true);
            }}
            className="glass-btn glass-btn-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            Log Studio Round
          </button>
        </div>
      </div>

      {/* Course Hero Card */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isActive ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {course.status || 'Active'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {course.badge}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              {course.difficulty}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-red-500 shrink-0" />
            {course.name}
          </h1>

          <p className="text-sm text-[var(--text-muted)]">
            {course.location}
            {course.description ? ` — ${course.description}` : ''}
          </p>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-red-500" />
              Par &amp; Yardage
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              Par {course.par} • {course.yardage}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              {teeBoxes.length} tee box configurations
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              Course Record
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {course.courseRecord || leaderboard[0]?.score || 'E'}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
              Holder: {course.recordHolder || leaderboard[0]?.name || '—'}
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-500" />
              Total Rounds
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {Number(course.plays).toLocaleString()}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Logged across RSG bays
            </div>
          </div>

          <div className="glass-elevated rounded-xl p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-emerald-500" />
              Rating / Slope
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono-tech text-[var(--text-primary)] mt-1">
              {course.rating || '72.4 / 132'}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Greens: {course.greenSpeed || '11.5 Stimp'}
            </div>
          </div>
        </div>
      </div>

      {/* Feature Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-xl glass-elevated gap-1">
        {[
          { id: 'leaderboard', label: 'Course Leaderboard & Events', icon: Trophy },
          { id: 'holes', label: 'Tee Boxes & Signature Holes', icon: Layers },
          { id: 'specs', label: 'Conditions & Bay Specs', icon: Target },
        ].map((tab) => {
          const Icon = tab.icon;
          const tabActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                tabActive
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

      {/* TAB 1: LEADERBOARD & LINKED EVENTS */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-5">
          {linkedEvents.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Active Live Events on {course.name} ({linkedEvents.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {linkedEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => navigate(`/rsg-club/events/${ev.id}`)}
                    className="glass-elevated rounded-xl p-4 text-left hover:border-red-500/40 border border-transparent transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                        {ev.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-1">
                        {ev.meta} • Lead: {ev.lead} • {ev.players} players
                      </div>
                    </div>
                    <span className="font-mono-tech font-bold text-sm text-amber-600 dark:text-amber-400 shrink-0">
                      {ev.prizePool}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Top Course Rounds ({filteredLeaderboard.length})
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Verified 18-hole &amp; par-3 scores recorded on {course.name}
                </p>
              </div>
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  placeholder="Search player, bay, or tee..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl glass-elevated text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <th className="py-3 px-4">POS</th>
                    <th className="py-3 px-4">PLAYER</th>
                    <th className="py-3 px-4">STUDIO / BAY</th>
                    <th className="py-3 px-4">SCORE</th>
                    <th className="py-3 px-4">TEE BOX</th>
                    <th className="py-3 px-4">RECORDED</th>
                    <th className="py-3 px-4 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                  {filteredLeaderboard.map((row) => (
                    <tr
                      key={`${row.rank}-${row.name}`}
                      className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono-tech font-bold text-[var(--text-primary)]">
                        #{row.rank}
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
                        {row.score}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {row.tee}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TEE BOXES & SIGNATURE HOLES */}
      {activeTab === 'holes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {teeBoxes.map((tee, idx) => {
              const selected = idx === selectedTeeIdx;
              return (
                <button
                  key={tee.name}
                  type="button"
                  onClick={() => setSelectedTeeIdx(idx)}
                  className={`glass-card rounded-2xl p-4 text-left transition-all cursor-pointer border ${
                    selected
                      ? 'border-red-500/60 ring-1 ring-red-500/30'
                      : 'border-[var(--border-subtle)] hover:border-[var(--text-muted)]'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Tee Configuration
                  </div>
                  <div className="text-base font-bold text-[var(--text-primary)] mt-1">
                    {tee.name}
                  </div>
                  <div className="text-xs font-mono-tech text-[var(--text-secondary)] mt-1">
                    {tee.yardage} • Rating/Slope: {tee.rating}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Signature Holes ({activeTee.name})
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Key strategic holes and LiDAR pin notes for {course.name}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <th className="py-3 px-4">HOLE</th>
                    <th className="py-3 px-4">PAR</th>
                    <th className="py-3 px-4">YARDAGE</th>
                    <th className="py-3 px-4">HANDICAP</th>
                    <th className="py-3 px-4">COURSE NOTES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                  {signatureHoles.map((h) => (
                    <tr key={h.hole} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4 font-mono-tech font-bold text-[var(--text-primary)]">
                        Hole {h.hole}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-secondary)]">
                        Par {h.par}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-primary)]">
                        {h.yards} YD
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-muted)]">
                        HCP {h.hcp}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {h.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONDITIONS & BAY SPECS */}
      {activeTab === 'specs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Default Playing Conditions
            </h3>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Green Speed</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {course.greenSpeed || '11.5 Stimp'}
              </span>
            </div>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Difficulty Profile</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {course.difficulty}
              </span>
            </div>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Mapping Technology</span>
              <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                {course.badge} • 4K LiDAR Verified
              </span>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Studio &amp; Hardware Compatibility
            </h3>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">RSG Launch Monitors</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Pro, Club &amp; Arena Series
              </span>
            </div>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Membership Tier</span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                RSG Club Core &amp; Lifetime
              </span>
            </div>
            <div className="glass-elevated rounded-xl p-3.5 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">Cloud Telemetry Sync</span>
              <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                Enabled (Real-Time)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Log Studio Round Modal */}
      {showLogRoundModal &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="glass-card rounded-2xl w-full max-w-md p-5 space-y-4 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Log Studio Round
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {course.name} • {course.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLogRoundModal(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleLogRound} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Player Name
                  </label>
                  <input
                    type="text"
                    required
                    value={roundPlayer}
                    onChange={(e) => setRoundPlayer(e.target.value)}
                    placeholder="e.g. Marcus Vance"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Studio / Bay
                  </label>
                  <input
                    type="text"
                    value={roundStudio}
                    onChange={(e) => setRoundStudio(e.target.value)}
                    placeholder="e.g. Bay 01 • Detroit Metro"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Score (e.g. -3 (69))
                  </label>
                  <input
                    type="text"
                    required
                    value={roundScore}
                    onChange={(e) => setRoundScore(e.target.value)}
                    placeholder="e.g. -3 (69)"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Tee Box
                  </label>
                  <select
                    value={roundTee}
                    onChange={(e) => setRoundTee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    {teeBoxes.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name} ({t.yardage})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowLogRoundModal(false)}
                    className="glass-btn glass-btn-secondary px-4 py-2 text-xs sm:text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="glass-btn glass-btn-primary px-4 py-2 text-xs sm:text-sm"
                  >
                    Save Round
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
