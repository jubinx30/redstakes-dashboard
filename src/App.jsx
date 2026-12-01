import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import SignInView from './components/auth/SignInView';
import OverviewView from './components/views/OverviewView';
import {
  ProShopView,
  CoursesClubView,
  OrdersView,
  TelemetryView,
  PlayersView,
  ArenaView,
  InquiriesView,
  SettingsView,
} from './components/views/SubViews';
import {
  ADMIN_USER,
  RSG_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_INQUIRIES,
  COURSES_CATALOG,
  CLUB_EVENTS,
  ARENA_LEADERBOARD,
  PLAYERS_DIRECTORY,
  TELEMETRY_SHOTS,
  STUDIO_BAYS,
} from './data/dashboardData';

const VIEW_META = {
  overview: {
    title: 'Dashboard',
    subtitle: 'Red Stakes Golf • Pro Studio, Telemetry & Pro Shop Overview',
  },
  'pro-shop': {
    title: 'Pro Shop Catalog',
    subtitle: 'Turn-key simulators, launch monitors, enclosures & RSG gear',
  },
  'courses-club': {
    title: 'Courses & RSG Club',
    subtitle: '4K LiDAR course library, Club Lifetime & live events',
  },
  orders: {
    title: 'Orders & Settlements',
    subtitle: 'Studio acquisitions, bank wire, Affirm financing & card settlements',
  },
  telemetry: {
    title: 'Telemetry & AI Coach',
    subtitle: 'Live bay sensors, ball/club kinematics & impact radar',
  },
  players: {
    title: 'Players & Members',
    subtitle: 'RSG Founders, Club Lifetime members & studio owners',
  },
  arena: {
    title: 'Arena & Tournaments',
    subtitle: 'Live stakes leaderboards, CTP challenges & prize pools',
  },
  inquiries: {
    title: 'Bay & Coach Inquiries',
    subtitle: 'Custom bay builds, calibration checks & Nick Bradley swing reviews',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Optical sensor calibration, bay lighting & console theme',
  },
};

export default function App() {
  const [theme, setTheme] = useState('light');
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [activeView, setActiveView] = useState('overview');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [products, setProducts] = useState(RSG_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [inquiries, setInquiries] = useState(INITIAL_INQUIRIES);
  const [courses, setCourses] = useState(COURSES_CATALOG);
  const [clubEvents, setClubEvents] = useState(CLUB_EVENTS);
  const [players, setPlayers] = useState(PLAYERS_DIRECTORY);
  const [bays, setBays] = useState(STUDIO_BAYS);

  // Modals
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showAddPlayerModal, setShowAddPlayerModal] = useState(false);

  // New Product Form
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdCat, setNewProdCat] = useState('Studios');
  const [newProdPrice, setNewProdPrice] = useState('12100');
  const [newProdStock, setNewProdStock] = useState('10');

  // New Settlement Form
  const [newOrderCustomer, setNewOrderCustomer] = useState('');
  const [newOrderProduct, setNewOrderProduct] = useState(RSG_PRODUCTS[0].title);
  const [newOrderMethod, setNewOrderMethod] = useState('Bank Wire');
  const [newOrderAmount, setNewOrderAmount] = useState('16500');

  // New Course Form
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseLoc, setNewCourseLoc] = useState('');
  const [newCoursePar, setNewCoursePar] = useState('72');
  const [newCourseYardage, setNewCourseYardage] = useState('7,150 YD');
  const [newCourseDiff, setNewCourseDiff] = useState('Championship');

  // New Club Event / Tournament Form
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventCourse, setNewEventCourse] = useState(COURSES_CATALOG[0].name);
  const [newEventMeta, setNewEventMeta] = useState('18 Holes • Stroke Play');
  const [newEventPrize, setNewEventPrize] = useState('$5,000');

  // New Player / Member Form
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerHandle, setNewPlayerHandle] = useState('');
  const [newPlayerRole, setNewPlayerRole] = useState('Golfer / Club');
  const [newPlayerHcp, setNewPlayerHcp] = useState('2.4');
  const [newPlayerTier, setNewPlayerTier] = useState('RSG Club Lifetime');
  const [newPlayerStudio, setNewPlayerStudio] = useState('Bay 03 • Detroit Metro Club');
  const [newPlayerBag, setNewPlayerBag] = useState('Qi10 • P770 • MG4');

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
  }, [theme]);

  if (!isSignedIn) {
    return <SignInView onSignIn={() => setIsSignedIn(true)} />;
  }

  const unreadCount = inquiries.filter((i) => i.status === 'Unread').length;
  const meta = VIEW_META[activeView] || VIEW_META.overview;

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleUpdateCourse = (updatedCourse) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c))
    );
  };

  const handleUpdateClubEvent = (updatedEvent) => {
    setClubEvents((prev) =>
      prev.map((ev) => (ev.id === updatedEvent.id ? updatedEvent : ev))
    );
  };

  const handleUpdatePlayer = (updatedPlayer) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p))
    );
  };

  const handleDeletePlayer = (playerId) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
  };

  const handleUpdateBay = (updatedBay) => {
    setBays((prev) =>
      prev.map((b) => (b.id === updatedBay.id ? updatedBay : b))
    );
  };

  const handleSetOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const handleToggleOrderStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: o.status === 'Paid' ? 'Pending' : 'Paid' }
          : o
      )
    );
  };

  const handleToggleInquiryStatus = (inqId) => {
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === inqId
          ? { ...i, status: i.status === 'Unread' ? 'Resolved' : 'Unread' }
          : i
      )
    );
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProdTitle.trim()) return;
    const created = {
      id: `custom-${Date.now()}`,
      title: newProdTitle.trim(),
      tagline: 'CUSTOM ADMIN LISTING',
      category: newProdCat,
      price: Number(newProdPrice) || 0,
      badge: 'NEW',
      deliveryStatus: 'IN STOCK',
      sensorBadge: 'RSG VERIFIED',
      stock: Number(newProdStock) || 1,
      rating: 5.0,
      reviewCount: 1,
      image: '/images/shop/pro-studio-club.png',
      requirements: 'Standard RSG Studio specification',
    };
    setProducts((prev) => [created, ...prev]);
    setNewProdTitle('');
    setShowAddProductModal(false);
    setActiveView('pro-shop');
  };

  const handleCreateSettlement = (e) => {
    e.preventDefault();
    if (!newOrderCustomer.trim()) return;
    const now = new Date();
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(
      now.getDate()
    ).padStart(2, '0')}/${now.getFullYear()}`;
    const created = {
      id: `RSG-20261201-${Math.floor(4100 + Math.random() * 899)}`,
      customer: newOrderCustomer.trim(),
      email: `${newOrderCustomer.trim().toLowerCase().replace(/\s+/g, '.')}@rsgclub.io`,
      product: newOrderProduct,
      category: 'Studios',
      paymentMethod: newOrderMethod,
      amount: Number(newOrderAmount) || 0,
      status: 'Paid',
      date: dateStr,
    };
    setOrders((prev) => [created, ...prev]);
    setNewOrderCustomer('');
    setShowSettlementModal(false);
  };

  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    const created = {
      id: `c-${Date.now()}`,
      name: newCourseName.trim(),
      location: newCourseLoc.trim() || 'Brighton, MI',
      par: Number(newCoursePar) || 72,
      yardage: newCourseYardage.trim() || '7,100 YD',
      difficulty: newCourseDiff.trim() || 'Championship',
      badge: '4K LiDAR',
      plays: 0,
      image: '/images/lifestyle_wide.png',
    };
    setCourses((prev) => [created, ...prev]);
    setNewCourseName('');
    setNewCourseLoc('');
    setShowAddCourseModal(false);
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const created = {
      id: `ev-${Date.now()}`,
      title: newEventTitle.trim(),
      course: newEventCourse,
      meta: newEventMeta.trim() || '18 Holes • Stroke Play',
      timeRemaining: '7d 00h',
      lead: 'E (72)',
      players: 1,
      prizePool: newEventPrize.trim() || '$2,500',
      status: 'Open',
    };
    setClubEvents((prev) => [created, ...prev]);
    setNewEventTitle('');
    setShowAddEventModal(false);
  };

  const handleCreatePlayer = (e) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;
    const slug = newPlayerName.trim().toLowerCase().replace(/\s+/g, '_');
    const rawHandle = newPlayerHandle.trim() || `@${slug}`;
    const created = {
      id: `p-${Date.now()}`,
      name: newPlayerName.trim(),
      handle: rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`,
      email: `${slug}@rsgclub.io`,
      role: newPlayerRole,
      status: 'Active',
      handicap: newPlayerHcp.trim() || '0.0',
      tier: newPlayerTier,
      homeStudio: newPlayerStudio.trim() || 'Detroit Metro Club',
      totalShots: '0',
      lifetimeSoftware: true,
      bagSummary: newPlayerBag.trim() || 'Custom RSG Bag',
      joinedDate: 'Dec 01, 2026',
    };
    setPlayers((prev) => [created, ...prev]);
    setNewPlayerName('');
    setNewPlayerHandle('');
    setShowAddPlayerModal(false);
  };

  return (
    <div
      className="min-h-screen w-full flex"
      style={{
        background:
          theme === 'dark'
            ? 'radial-gradient(circle at 85% 10%, rgba(220, 38, 38, 0.09) 0%, transparent 38%), radial-gradient(circle at 25% 85%, rgba(16, 185, 129, 0.06) 0%, transparent 40%), #171c26'
            : 'radial-gradient(circle at 85% 10%, rgba(220, 38, 38, 0.06) 0%, transparent 38%), #f4f6fa',
      }}
    >
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        unreadInquiries={unreadCount}
        adminUser={ADMIN_USER}
        onSignOut={() => setIsSignedIn(false)}
        sidebarVisible={sidebarVisible}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          unreadCount={unreadCount}
          onOpenInquiries={() => setActiveView('inquiries')}
          sidebarVisible={sidebarVisible}
          onToggleSidebar={() => {
            if (window.innerWidth >= 1024) {
              setSidebarVisible((v) => !v);
            } else {
              setMobileMenuOpen((o) => !o);
            }
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          adminUser={ADMIN_USER}
        />

        <main className="flex-1 py-4 sm:py-6 px-[20px] w-full">
          {activeView === 'overview' && (
            <OverviewView
              products={products}
              orders={orders}
              inquiries={inquiries}
              players={players}
              bays={bays}
              onNavigate={setActiveView}
              onOpenAddProduct={() => setShowAddProductModal(true)}
              onOpenRecordSettlement={() => setShowSettlementModal(true)}
            />
          )}

          {activeView === 'pro-shop' && (
            <ProShopView
              products={products}
              searchQuery={searchQuery}
              onOpenAddProduct={() => setShowAddProductModal(true)}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {activeView === 'courses-club' && (
            <CoursesClubView
              courses={courses}
              clubEvents={clubEvents}
              bays={bays}
              onOpenAddCourse={() => setShowAddCourseModal(true)}
              onOpenAddEvent={() => setShowAddEventModal(true)}
              onUpdateCourse={handleUpdateCourse}
              onUpdateClubEvent={handleUpdateClubEvent}
            />
          )}

          {activeView === 'orders' && (
            <OrdersView
              orders={orders}
              searchQuery={searchQuery}
              onToggleOrderStatus={handleToggleOrderStatus}
              onSetOrderStatus={handleSetOrderStatus}
              onOpenRecordSettlement={() => setShowSettlementModal(true)}
            />
          )}

          {activeView === 'telemetry' && (
            <TelemetryView
              telemetryShots={TELEMETRY_SHOTS}
              bays={bays}
              onUpdateBay={handleUpdateBay}
            />
          )}

          {activeView === 'players' && (
            <PlayersView
              players={players}
              onOpenAddPlayer={() => setShowAddPlayerModal(true)}
              onUpdatePlayer={handleUpdatePlayer}
              onDeletePlayer={handleDeletePlayer}
            />
          )}

          {activeView === 'arena' && (
            <ArenaView
              leaderboard={ARENA_LEADERBOARD}
              clubEvents={clubEvents}
              onOpenAddTournament={() => setShowAddEventModal(true)}
              onUpdateClubEvent={handleUpdateClubEvent}
            />
          )}

          {activeView === 'inquiries' && (
            <InquiriesView
              inquiries={inquiries}
              onToggleInquiryStatus={handleToggleInquiryStatus}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              adminUser={ADMIN_USER}
            />
          )}
        </main>
      </div>

      {/* Modal: Add Pro Shop Product */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-6 relative">
            <button
              onClick={() => setShowAddProductModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              Add Pro Shop Product
            </h3>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Catalog a new simulator studio, launch monitor, enclosure or gear item.
            </p>
            <form onSubmit={handleCreateProduct} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={newProdTitle}
                  onChange={(e) => setNewProdTitle(e.target.value)}
                  placeholder="e.g. RSG Pro Studio | Tour Bay"
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Category
                  </label>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Studios">Studios</option>
                    <option value="Monitors">Monitors</option>
                    <option value="Bays">Bays</option>
                    <option value="Gear">Gear</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Initial Stock Units
                </label>
                <input
                  type="number"
                  required
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-4 py-2 text-sm">
                  Save to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Studio Settlement */}
      {showSettlementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-6 relative">
            <button
              onClick={() => setShowSettlementModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              Record Studio Settlement
            </h3>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Log a new bank wire, Affirm financing, or card order settlement.
            </p>
            <form onSubmit={handleCreateSettlement} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Golfer / Buyer Name
                </label>
                <input
                  type="text"
                  required
                  value={newOrderCustomer}
                  onChange={(e) => setNewOrderCustomer(e.target.value)}
                  placeholder="e.g. Jordan Spieth"
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Product / Package
                </label>
                <select
                  value={newOrderProduct}
                  onChange={(e) => setNewOrderProduct(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title} (${p.price.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Payment Method
                  </label>
                  <select
                    value={newOrderMethod}
                    onChange={(e) => setNewOrderMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Bank Wire">Bank Wire</option>
                    <option value="Affirm Financing">Affirm Financing</option>
                    <option value="Card">Card</option>
                    <option value="Apple Pay">Apple Pay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Settlement (USD)
                  </label>
                  <input
                    type="number"
                    required
                    value={newOrderAmount}
                    onChange={(e) => setNewOrderAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSettlementModal(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-4 py-2 text-sm">
                  Record Settlement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add 4K LiDAR Course */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-6 relative">
            <button
              onClick={() => setShowAddCourseModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              Add 4K LiDAR Course
            </h3>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Publish a new LiDAR-mapped course to the RSG Club library.
            </p>
            <form onSubmit={handleCreateCourse} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  placeholder="e.g. Augusta Pines Championship"
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={newCourseLoc}
                  onChange={(e) => setNewCourseLoc(e.target.value)}
                  placeholder="e.g. Bandon, OR"
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Par
                  </label>
                  <input
                    type="number"
                    required
                    value={newCoursePar}
                    onChange={(e) => setNewCoursePar(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Yardage
                  </label>
                  <input
                    type="text"
                    required
                    value={newCourseYardage}
                    onChange={(e) => setNewCourseYardage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Difficulty / Profile
                </label>
                <input
                  type="text"
                  value={newCourseDiff}
                  onChange={(e) => setNewCourseDiff(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-4 py-2 text-sm">
                  Add Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add RSG Club Event / Arena Tournament */}
      {showAddEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-6 relative">
            <button
              onClick={() => setShowAddEventModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              Add Club Event / Tournament
            </h3>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Schedule a new RSG Club challenge or Arena live-stakes tournament.
            </p>
            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Event / Tournament Title
                </label>
                <input
                  type="text"
                  required
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="e.g. Winter Classic — Pebble Bay"
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Course
                </label>
                <select
                  value={newEventCourse}
                  onChange={(e) => setNewEventCourse(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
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
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Format
                  </label>
                  <input
                    type="text"
                    value={newEventMeta}
                    onChange={(e) => setNewEventMeta(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Prize Pool
                  </label>
                  <input
                    type="text"
                    value={newEventPrize}
                    onChange={(e) => setNewEventPrize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-4 py-2 text-sm">
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Player / Member */}
      {showAddPlayerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-6 relative">
            <button
              onClick={() => setShowAddPlayerModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
              Add Player / RSG Member
            </h3>
            <p className="text-sm text-[var(--text-muted)] mb-4">
              Register a new golfer, RSG Club Lifetime member, or studio owner.
            </p>
            <form onSubmit={handleCreatePlayer} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Player Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    placeholder="e.g. Jordan Bell"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Handle
                  </label>
                  <input
                    type="text"
                    value={newPlayerHandle}
                    onChange={(e) => setNewPlayerHandle(e.target.value)}
                    placeholder="@jbell_golf"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Role
                  </label>
                  <select
                    value={newPlayerRole}
                    onChange={(e) => setNewPlayerRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Golfer / Club">Golfer / Club</option>
                    <option value="Studio Owner">Studio Owner</option>
                    <option value="Coach">Coach</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                    Handicap
                  </label>
                  <input
                    type="text"
                    value={newPlayerHcp}
                    onChange={(e) => setNewPlayerHcp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Membership Tier
                </label>
                <select
                  value={newPlayerTier}
                  onChange={(e) => setNewPlayerTier(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="RSG Club Lifetime">RSG Club Lifetime</option>
                  <option value="RSG Founder">RSG Founder</option>
                  <option value="Pro Studio | Club Edition">Pro Studio | Club Edition</option>
                  <option value="RSG One | Studio Edition">RSG One | Studio Edition</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Home Studio / Bay
                </label>
                <input
                  type="text"
                  value={newPlayerStudio}
                  onChange={(e) => setNewPlayerStudio(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">
                  Bag Specs Summary
                </label>
                <input
                  type="text"
                  value={newPlayerBag}
                  onChange={(e) => setNewPlayerBag(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-elevated text-base text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddPlayerModal(false)}
                  className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-4 py-2 text-sm">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
