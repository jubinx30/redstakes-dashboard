import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  Search,
  Trophy,
  Check,
  MapPin,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { CLUB_EVENTS } from '../../data/dashboardData';

const INITIAL_CLUB_COURSES = [
  {
    id: 'course-1',
    name: 'Oregon Dunes',
    location: 'Bandon, OR',
    par: 72,
    yardage: '7,120 YD',
    difficulty: 'Coastal Wind',
    badge: 'RSG Club',
    plays: 1120,
    status: 'Active',
  },
  {
    id: 'course-2',
    name: "Palmer's Place",
    location: 'Orlando, FL',
    par: 72,
    yardage: '7,240 YD',
    difficulty: 'Championship',
    badge: '4K LiDAR',
    plays: 1640,
    status: 'Active',
  },
  {
    id: 'course-3',
    name: 'Melbourne Golf Club',
    location: 'Melbourne, AU',
    par: 71,
    yardage: '6,985 YD',
    difficulty: 'Sandbelt Firm',
    badge: 'RSG Tour',
    plays: 980,
    status: 'Active',
  },
  {
    id: 'course-4',
    name: "Cog's Corner",
    location: 'Lemont, IL',
    par: 72,
    yardage: '7,050 YD',
    difficulty: 'Tour Pin',
    badge: '4K LiDAR',
    plays: 845,
    status: 'Active',
  },
  {
    id: 'course-5',
    name: 'Desert Dunes',
    location: 'Scottsdale, AZ',
    par: 72,
    yardage: '7,310 YD',
    difficulty: 'Desert Canyon',
    badge: 'Laser Mapped',
    plays: 1290,
    status: 'Active',
  },
  {
    id: 'course-6',
    name: 'Oak Hill Par 3',
    location: 'Rochester, NY',
    par: 54,
    yardage: '2,480 YD',
    difficulty: 'Precision Par 3',
    badge: 'RSG Club',
    plays: 1410,
    status: 'Active',
  },
  {
    id: 'course-7',
    name: 'Pines Paradise',
    location: 'Pinehurst, NC',
    par: 70,
    yardage: '7,190 YD',
    difficulty: 'Pine Straw',
    badge: '4K LiDAR',
    plays: 1035,
    status: 'Active',
  },
  {
    id: 'course-8',
    name: 'Coastal Challenge',
    location: 'Monterey, CA',
    par: 72,
    yardage: '7,075 YD',
    difficulty: 'Ocean Breeze',
    badge: 'Arena Hub',
    plays: 1920,
    status: 'Active',
  },
];

const INITIAL_MEMBERSHIPS = [
  {
    id: 'club-core',
    name: 'RSG Club Core',
    description: 'Included with every RSG simulator and launch monitor.',
    price: 0,
    priceLabel: 'Included free',
    billing: 'Included',
    highlights: ['Curated courses and practice ranges', 'Select events and live scoring'],
    image: null,
    status: 'Active',
  },
  {
    id: 'club-lifetime',
    name: 'RSG Club Lifetime',
    description: 'Full course catalog, unlimited tournaments, and zero renewals.',
    price: 750,
    priceLabel: '$750',
    billing: 'One-Time',
    highlights: [
      'All 8+ courses & ongoing additions',
      'Wager matches, leagues & charity events',
      'Included free in Club Edition studios',
    ],
    image: '/images/shop/club-lifetime.png',
    status: 'Active',
  },
];

export default function RsgClubView() {
  const [activeTab, setActiveTab] = useState('courses');
  const [searchQuery, setSearchQuery] = useState('');

  // Courses & Play state
  const [courses, setCourses] = useState(INITIAL_CLUB_COURSES);
  const [events, setEvents] = useState(CLUB_EVENTS);

  // Membership state
  const [memberships, setMemberships] = useState(INITIAL_MEMBERSHIPS);
  const [cartMemberships, setCartMemberships] = useState(() => new Set());

  // Modals
  const [showAddCoursePlayModal, setShowAddCoursePlayModal] = useState(false);
  const [addKind, setAddKind] = useState('course'); // 'course' | 'event'
  const [showAddMembershipModal, setShowAddMembershipModal] = useState(false);

  // Add Course Form
  const [courseName, setCourseName] = useState('');
  const [courseLocation, setCourseLocation] = useState('');
  const [coursePar, setCoursePar] = useState('72');
  const [courseYardage, setCourseYardage] = useState('7,100 YD');
  const [courseDifficulty, setCourseDifficulty] = useState('Championship');
  const [courseBadge, setCourseBadge] = useState('4K LiDAR');

  // Add Event Form
  const [eventTitle, setEventTitle] = useState('');
  const [eventCourse, setEventCourse] = useState(INITIAL_CLUB_COURSES[0].name);
  const [eventMeta, setEventMeta] = useState('18 Holes • HCP');
  const [eventTimeRemaining, setEventTimeRemaining] = useState('5d 00h');
  const [eventPrizePool, setEventPrizePool] = useState('$2,500');
  const [eventLead, setEventLead] = useState('E (72)');

  // Add Membership Form
  const [memName, setMemName] = useState('');
  const [memDescription, setMemDescription] = useState('');
  const [memPrice, setMemPrice] = useState('299');
  const [memBilling, setMemBilling] = useState('Annual');
  const [memHighlights, setMemHighlights] = useState(
    'Full 4K LiDAR course access, Weekly live-stakes tournaments'
  );

  const q = searchQuery.trim().toLowerCase();

  const filteredCourses = courses.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.difficulty.toLowerCase().includes(q) ||
      c.badge.toLowerCase().includes(q)
  );

  const filteredEvents = events.filter(
    (ev) =>
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.course.toLowerCase().includes(q) ||
      ev.meta.toLowerCase().includes(q)
  );

  const filteredMemberships = memberships.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.billing.toLowerCase().includes(q)
  );

  const toggleMembershipCart = (memId) => {
    setCartMemberships((prev) => {
      const next = new Set(prev);
      if (next.has(memId)) next.delete(memId);
      else next.add(memId);
      return next;
    });
  };

  const openCoursePlayModal = (kind) => {
    setAddKind(kind);
    if (courses.length > 0 && !eventCourse) {
      setEventCourse(courses[0].name);
    }
    setShowAddCoursePlayModal(true);
  };

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!courseName.trim()) return;
    const created = {
      id: `course-${Date.now()}`,
      name: courseName.trim(),
      location: courseLocation.trim() || 'Brighton, MI',
      par: Number(coursePar) || 72,
      yardage: courseYardage.trim() || '7,000 YD',
      difficulty: courseDifficulty.trim() || 'Championship',
      badge: courseBadge.trim() || '4K LiDAR',
      plays: 0,
      status: 'Active',
    };
    setCourses((prev) => [created, ...prev]);
    setCourseName('');
    setCourseLocation('');
    setShowAddCoursePlayModal(false);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    const created = {
      id: `ev-${Date.now()}`,
      title: eventTitle.trim(),
      course: eventCourse || courses[0]?.name || 'Oregon Dunes',
      meta: eventMeta.trim() || '18 Holes • Stroke Play',
      timeRemaining: eventTimeRemaining.trim() || '5d 00h',
      lead: eventLead.trim() || 'E',
      players: 1,
      prizePool: eventPrizePool.trim() || '$1,000',
      status: 'Live',
    };
    setEvents((prev) => [created, ...prev]);
    setEventTitle('');
    setShowAddCoursePlayModal(false);
  };

  const handleAddMembership = (e) => {
    e.preventDefault();
    if (!memName.trim()) return;
    const numericPrice = Number(memPrice) || 0;
    const created = {
      id: `mem-${Date.now()}`,
      name: memName.trim(),
      description:
        memDescription.trim() || 'RSG Club virtual golf & tournament membership.',
      price: numericPrice,
      priceLabel:
        numericPrice === 0
          ? 'Included free'
          : `$${numericPrice.toLocaleString()}${memBilling === 'Monthly' ? '/mo' : memBilling === 'Annual' ? '/yr' : ''}`,
      billing: memBilling,
      highlights: memHighlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: null,
      status: 'Active',
    };
    setMemberships((prev) => [...prev, created]);
    setMemName('');
    setMemDescription('');
    setShowAddMembershipModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            RSG Club
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Virtual courses, online competition, and club membership
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* 2-Tab Segmented Control */}
          <div className="inline-flex items-center p-1 rounded-xl glass-elevated">
            {[
              { id: 'courses', label: 'Courses & Play' },
              { id: 'membership', label: 'Membership' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'courses' ? (
            <button
              type="button"
              onClick={() => openCoursePlayModal('course')}
              className="glass-btn glass-btn-primary px-4 py-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Courses &amp; Play
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddMembershipModal(true)}
              className="glass-btn glass-btn-primary px-4 py-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Membership
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'courses'
                ? 'Search featured courses, locations, or live events...'
                : 'Search membership tiers, billing types, or perks...'
            }
            className="w-full pl-9 pr-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>
      </div>

      {/* TAB 1: COURSES & PLAY (TABULAR FORMAT) */}
      {activeTab === 'courses' && (
        <div className="space-y-5">
          {/* Featured Courses Table */}
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Featured Courses ({filteredCourses.length})
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  4K LiDAR virtual courses available across RSG Club bays
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCoursePlayModal('course')}
                className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-red-500" />
                Add Course
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <th className="py-3 px-4">COURSE #</th>
                    <th className="py-3 px-4">COURSE NAME</th>
                    <th className="py-3 px-4">LOCATION</th>
                    <th className="py-3 px-4">PAR / YARDAGE</th>
                    <th className="py-3 px-4">DIFFICULTY</th>
                    <th className="py-3 px-4">BADGE</th>
                    <th className="py-3 px-4">ROUNDS</th>
                    <th className="py-3 px-4 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                  {filteredCourses.map((course, idx) => (
                    <tr
                      key={course.id}
                      className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono-tech font-semibold text-[var(--text-secondary)] whitespace-nowrap">
                        #{String(idx + 1).padStart(3, '0')}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          {course.name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {course.location}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-primary)] whitespace-nowrap">
                        Par {course.par} • {course.yardage}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {course.difficulty}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          {course.badge}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {course.plays.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setCourses((prev) => prev.filter((c) => c.id !== course.id))
                          }
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Remove course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Events & Play Table */}
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Live Events &amp; Play ({filteredEvents.length})
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Active Closest-to-the-Pin, Stroke Play, and tournament leaderboards
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCoursePlayModal('event')}
                className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-red-500" />
                Add Event
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <th className="py-3 px-4">EVENT</th>
                    <th className="py-3 px-4">COURSE</th>
                    <th className="py-3 px-4">FORMAT</th>
                    <th className="py-3 px-4">CURRENT LEAD</th>
                    <th className="py-3 px-4">PLAYERS</th>
                    <th className="py-3 px-4">PRIZE POOL</th>
                    <th className="py-3 px-4">TIME LEFT</th>
                    <th className="py-3 px-4 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                  {filteredEvents.map((ev) => (
                    <tr
                      key={ev.id}
                      className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          {ev.title}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {ev.course}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-muted)] whitespace-nowrap">
                        {ev.meta}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {ev.lead}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech text-[var(--text-secondary)] whitespace-nowrap">
                        {ev.players}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tech font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                        {ev.prizePool}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-mono-tech font-semibold text-[var(--text-secondary)]">
                          {ev.timeRemaining}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setEvents((prev) => prev.filter((item) => item.id !== ev.id))
                          }
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Remove event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MEMBERSHIP (TABULAR FORMAT) */}
      {activeTab === 'membership' && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Membership Tiers ({filteredMemberships.length})
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                RSG Club Core and Lifetime passes for virtual courses &amp; tournaments
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddMembershipModal(true)}
              className="glass-btn glass-btn-secondary px-3.5 py-1.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5 text-red-500" />
              Add Membership
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  <th className="py-3 px-4">TIER NAME</th>
                  <th className="py-3 px-4">DESCRIPTION</th>
                  <th className="py-3 px-4">PRICE</th>
                  <th className="py-3 px-4">BILLING</th>
                  <th className="py-3 px-4">INCLUDED PERKS</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {filteredMemberships.map((tier) => {
                  const inCart = cartMemberships.has(tier.id);
                  return (
                    <tr
                      key={tier.id}
                      className="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {tier.image ? (
                            <img
                              src={tier.image}
                              alt={tier.name}
                              className="w-12 h-8 rounded-md object-contain bg-white border border-[var(--border-subtle)] p-0.5 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-8 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[10px] font-bold text-[var(--text-muted)] shrink-0">
                              CORE
                            </div>
                          )}
                          <span className="font-bold text-[var(--text-primary)]">
                            {tier.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[var(--text-secondary)] max-w-[260px]">
                        {tier.description}
                      </td>
                      <td className="py-4 px-4 font-mono-tech font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {tier.priceLabel}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                          {tier.billing}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-[var(--text-secondary)]">
                        <ul className="space-y-1">
                          {tier.highlights.map((h) => (
                            <li key={h} className="flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {tier.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {tier.price > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleMembershipCart(tier.id)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                                inCart
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                                  : 'bg-[#c92a2a] text-white hover:bg-[#b82222]'
                              }`}
                            >
                              {inCart ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Added to cart
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  Add to cart
                                </>
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setMemberships((prev) =>
                                prev.filter((item) => item.id !== tier.id)
                              )
                            }
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Remove membership"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Courses & Play */}
      {showAddCoursePlayModal &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md glass-card rounded-2xl p-5 relative">
              <button
                type="button"
                onClick={() => setShowAddCoursePlayModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
                Add Courses &amp; Play
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Add a new virtual course or live competition event to RSG Club.
              </p>

              {/* Kind Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl glass-elevated mb-4">
                <button
                  type="button"
                  onClick={() => setAddKind('course')}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    addKind === 'course'
                      ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  New Course
                </button>
                <button
                  type="button"
                  onClick={() => setAddKind('event')}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    addKind === 'event'
                      ? 'bg-[var(--bg-card-solid)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  New Play Event
                </button>
              </div>

              {addKind === 'course' ? (
                <form onSubmit={handleAddCourse} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Course Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      placeholder="e.g. Pebble Beach Links"
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={courseLocation}
                        onChange={(e) => setCourseLocation(e.target.value)}
                        placeholder="Monterey, CA"
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Par
                      </label>
                      <input
                        type="number"
                        value={coursePar}
                        onChange={(e) => setCoursePar(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Yardage
                      </label>
                      <input
                        type="text"
                        value={courseYardage}
                        onChange={(e) => setCourseYardage(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Difficulty
                      </label>
                      <input
                        type="text"
                        value={courseDifficulty}
                        onChange={(e) => setCourseDifficulty(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Badge
                    </label>
                    <input
                      type="text"
                      value={courseBadge}
                      onChange={(e) => setCourseBadge(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddCoursePlayModal(false)}
                      className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="glass-btn glass-btn-primary px-3.5 py-2 text-xs">
                      Add Course
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleAddEvent} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      placeholder="e.g. Weekend Closest to Pin"
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Course
                    </label>
                    <select
                      value={eventCourse}
                      onChange={(e) => setEventCourse(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Format
                      </label>
                      <input
                        type="text"
                        value={eventMeta}
                        onChange={(e) => setEventMeta(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Prize Pool
                      </label>
                      <input
                        type="text"
                        value={eventPrizePool}
                        onChange={(e) => setEventPrizePool(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Time Left
                      </label>
                      <input
                        type="text"
                        value={eventTimeRemaining}
                        onChange={(e) => setEventTimeRemaining(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Initial Lead
                      </label>
                      <input
                        type="text"
                        value={eventLead}
                        onChange={(e) => setEventLead(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddCoursePlayModal(false)}
                      className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="glass-btn glass-btn-primary px-3.5 py-2 text-xs">
                      Add Event
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Modal: Add Membership */}
      {showAddMembershipModal &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md glass-card rounded-2xl p-5 relative">
              <button
                type="button"
                onClick={() => setShowAddMembershipModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
                Add Membership Tier
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Create a new RSG Club membership plan and perks.
              </p>

              <form onSubmit={handleAddMembership} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Tier Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memName}
                    onChange={(e) => setMemName(e.target.value)}
                    placeholder="e.g. RSG Club Pro"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={memDescription}
                    onChange={(e) => setMemDescription(e.target.value)}
                    placeholder="Full course catalog & tournament access"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={memPrice}
                      onChange={(e) => setMemPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Billing
                    </label>
                    <select
                      value={memBilling}
                      onChange={(e) => setMemBilling(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                    >
                      <option value="Included">Included</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Annual">Annual</option>
                      <option value="One-Time">One-Time</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Perks (comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={memHighlights}
                    onChange={(e) => setMemHighlights(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddMembershipModal(false)}
                    className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="glass-btn glass-btn-primary px-3.5 py-2 text-xs">
                    Save Membership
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
