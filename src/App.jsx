import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import SignInView from './components/auth/SignInView';
import OverviewView from './components/views/OverviewView';
import UsersView from './components/views/UsersView';
import RsgClubView from './components/views/RsgClubView';
import LiveEventDetailView from './components/views/LiveEventDetailView';
import CourseDetailView from './components/views/CourseDetailView';
import AdminProfileView from './components/views/AdminProfileView';
import {
  ProShopView,
  CouponsView,
  OrdersView,
  PaymentsView,
  InquiriesView,
  SideDrawer,
} from './components/views/SubViews';
import {
  ADMIN_USER,
  RSG_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_INQUIRIES,
  PLAYERS_DIRECTORY,
  ROLE_PERMISSIONS,
  CLUB_EVENTS,
  CLUB_COURSES,
} from './data/dashboardData';

const ROUTE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Red Stakes Golf • Pro Shop, Coupons, Orders & Leads Overview',
  },
  '/products': {
    title: 'Products Catalog',
    subtitle: '18 Pro Shop items • Studios, Launch Monitors, Enclosures & Gear (365-day money-back)',
  },
  '/coupons': {
    title: 'Coupons',
    subtitle: 'Checkout promo codes (BF20), 15% Military/Medical/Teacher & Founder credits',
  },
  '/orders': {
    title: 'Orders',
    subtitle: 'Customer hardware acquisitions, studio fulfillment & order tracking',
  },
  '/payments': {
    title: 'Payments',
    subtitle: 'Bank wire, Affirm financing, Card & Apple Pay settlements',
  },
  '/inquiries': {
    title: 'Inquiries & Leads',
    subtitle: 'Room Fit clearance checks, service discount verifications & concierge leads',
  },
  '/users': {
    title: 'Users & Members',
    subtitle: 'Role-based directory for RSG golfers, studio owners, swing coaches & staff',
  },
  '/rsg-club': {
    title: 'RSG Club',
    subtitle: 'Virtual courses, online competition, and club membership',
  },
  '/rsg-club/live-events': {
    title: 'Live Events & Play',
    subtitle: 'Active Closest-to-the-Pin, Stroke Play, and tournament leaderboards',
  },
  '/rsg-club/featured-courses': {
    title: 'Featured Courses',
    subtitle: '4K LiDAR virtual courses available across RSG Club bays',
  },
  '/admin-profile': {
    title: 'Admin Profile',
    subtitle: 'Official administrative credentials & studio facility access',
  },
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [theme, setTheme] = useState('light');
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [products, setProducts] = useState(RSG_PRODUCTS);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [inquiries, setInquiries] = useState(INITIAL_INQUIRIES);
  const [users, setUsers] = useState(PLAYERS_DIRECTORY);
  const [events, setEvents] = useState(CLUB_EVENTS);
  const [courses, setCourses] = useState(CLUB_COURSES);
  const [adminUser, setAdminUser] = useState(ADMIN_USER);
  const [activeRole, setActiveRole] = useState('Admin');

  // Modals
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // New User Form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('Golfer / Club');
  const [newUserTier, setNewUserTier] = useState('RSG Club Core');
  const [newUserStudio, setNewUserStudio] = useState('Bay 01 • Detroit Metro Club');
  const [newUserHandicap, setNewUserHandicap] = useState('4.2');

  // New Product Form
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdCat, setNewProdCat] = useState('Studios');
  const [newProdPrice, setNewProdPrice] = useState('12650');
  const [newProdStock, setNewProdStock] = useState('10');

  // New Coupon Form
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponTitle, setNewCouponTitle] = useState('');
  const [newCouponType, setNewCouponType] = useState('Percentage');
  const [newCouponValue, setNewCouponValue] = useState('20');
  const [newCouponApplies, setNewCouponApplies] = useState('All Pro Shop Products');
  const [newCouponExpires, setNewCouponExpires] = useState('12/31/2026');

  // New Settlement / Order Form
  const [newOrderCustomer, setNewOrderCustomer] = useState('');
  const [newOrderProduct, setNewOrderProduct] = useState(RSG_PRODUCTS[0].title);
  const [newOrderMethod, setNewOrderMethod] = useState('Bank Wire');
  const [newOrderAmount, setNewOrderAmount] = useState('16500');

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
  }, [theme]);

  const handleSignIn = (signedInEmail) => {
    if (signedInEmail) {
      setAdminUser((prev) => ({ ...prev, email: signedInEmail }));
    }
    setIsSignedIn(true);
    navigate('/', { replace: true });
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    navigate('/login', { replace: true });
  };

  if (!isSignedIn) {
    return (
      <Routes>
        <Route path="/login" element={<SignInView onSignIn={handleSignIn} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === 'Unread').length;
  const meta = location.pathname.startsWith('/rsg-club/events/')
    ? {
        title: 'Live Event & Leaderboard',
        subtitle: 'Real-time standings, course conditions, prize pool & bay telemetry',
      }
    : location.pathname.startsWith('/rsg-club/courses/')
    ? {
        title: 'Featured Course Details',
        subtitle: 'Course leaderboard, tee boxes, signature holes & bay specifications',
      }
    : ROUTE_META[location.pathname] || ROUTE_META['/'];

  const handleUpdateEvent = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === updatedEvent.id ? updatedEvent : ev))
    );
  };

  const handleUpdateCourse = (updatedCourse) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c))
    );
  };

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleToggleCouponStatus = (couponId) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === couponId
          ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' }
          : c
      )
    );
  };

  const handleDeleteCoupon = (couponId) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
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

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    const rolePrefix =
      newUserRole === 'Admin'
        ? 'ADM'
        : newUserRole === 'Coach'
        ? 'CCH'
        : newUserRole === 'Studio Owner'
        ? 'OWN'
        : 'GLF';
    const nextNum = String(users.length + 1).padStart(3, '0');
    const handleSlug = newUserName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const created = {
      id: `p-${Date.now()}`,
      userCode: `RSG-${rolePrefix}-${nextNum}`,
      name: newUserName.trim(),
      handle: `@${handleSlug}`,
      email: newUserEmail.trim(),
      role: newUserRole,
      status: 'Active',
      handicap: newUserHandicap.trim() || '0.0',
      tier: newUserTier.trim() || 'RSG Club Core',
      homeStudio: newUserStudio.trim() || 'Bay 01 • Detroit Metro Club',
      totalShots: '0',
      lifetimeSoftware: newUserRole !== 'Golfer / Club',
      bagSummary: 'Standard RSG Fitting Bag',
      joinedDate: 'Dec 02, 2026',
    };
    setUsers((prev) => [created, ...prev]);
    setNewUserName('');
    setNewUserEmail('');
    setShowAddUserModal(false);
    navigate('/users');
  };

  const handleUpdateUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
  };

  const handleToggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
          : u
      )
    );
  };

  const handleDeleteUser = (userId) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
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
    navigate('/products');
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const created = {
      id: `cpn-${Date.now()}`,
      code: newCouponCode.trim().toUpperCase(),
      title: newCouponTitle.trim() || 'Custom Promo Campaign',
      discountType: newCouponType,
      discountValue: Number(newCouponValue) || 10,
      appliesTo: newCouponApplies.trim() || 'All Pro Shop Products',
      minOrder: 0,
      uses: 0,
      maxUses: 500,
      expires: newCouponExpires.trim() || '12/31/2026',
      status: 'Active',
    };
    setCoupons((prev) => [created, ...prev]);
    setNewCouponCode('');
    setNewCouponTitle('');
    setShowAddCouponModal(false);
    navigate('/coupons');
  };

  const handleCreateSettlement = (e) => {
    e.preventDefault();
    if (!newOrderCustomer.trim()) return;
    const now = new Date();
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(
      now.getDate()
    ).padStart(2, '0')}/${now.getFullYear()}`;
    const created = {
      id: `RSG-20261202-${Math.floor(4100 + Math.random() * 899)}`,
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

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background:
          theme === 'dark'
            ? 'radial-gradient(circle at 85% 10%, rgba(220, 38, 38, 0.09) 0%, transparent 38%), radial-gradient(circle at 25% 85%, rgba(16, 185, 129, 0.06) 0%, transparent 40%), #171c26'
            : 'radial-gradient(circle at 85% 10%, rgba(220, 38, 38, 0.06) 0%, transparent 38%), #f4f6fa',
      }}
    >
      <Sidebar
        unreadInquiries={unreadCount}
        adminUser={adminUser}
        onSignOut={handleSignOut}
        sidebarVisible={sidebarVisible}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`min-w-0 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarVisible ? 'lg:pl-[256px]' : 'lg:pl-0'
        }`}
      >
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          unreadCount={unreadCount}
          onOpenInquiries={() => navigate('/inquiries')}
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
          adminUser={adminUser}
          onOpenAdminProfile={() => navigate('/admin-profile')}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 py-4 sm:py-5 px-[20px] w-full">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewView
                  products={products}
                  coupons={coupons}
                  orders={orders}
                  inquiries={inquiries}
                  onOpenAddProduct={() => setShowAddProductModal(true)}
                  onOpenAddCoupon={() => setShowAddCouponModal(true)}
                  onOpenRecordSettlement={() => setShowSettlementModal(true)}
                />
              }
            />
            <Route
              path="/products"
              element={
                <ProShopView
                  products={products}
                  searchQuery={searchQuery}
                  onOpenAddProduct={() => setShowAddProductModal(true)}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                />
              }
            />
            <Route
              path="/coupons"
              element={
                <CouponsView
                  coupons={coupons}
                  searchQuery={searchQuery}
                  onOpenAddCoupon={() => setShowAddCouponModal(true)}
                  onToggleCouponStatus={handleToggleCouponStatus}
                  onDeleteCoupon={handleDeleteCoupon}
                />
              }
            />
            <Route
              path="/orders"
              element={
                <OrdersView
                  orders={orders}
                  searchQuery={searchQuery}
                  onToggleOrderStatus={handleToggleOrderStatus}
                  onSetOrderStatus={handleSetOrderStatus}
                  onOpenRecordSettlement={() => setShowSettlementModal(true)}
                />
              }
            />
            <Route
              path="/payments"
              element={
                <PaymentsView
                  orders={orders}
                  searchQuery={searchQuery}
                  onToggleOrderStatus={handleToggleOrderStatus}
                  onOpenRecordSettlement={() => setShowSettlementModal(true)}
                />
              }
            />
            <Route
              path="/inquiries"
              element={
                <InquiriesView
                  inquiries={inquiries}
                  onToggleInquiryStatus={handleToggleInquiryStatus}
                />
              }
            />
            <Route
              path="/rsg-club"
              element={<Navigate to="/rsg-club/live-events" replace />}
            />
            <Route
              path="/rsg-club/live-events"
              element={
                <RsgClubView
                  section="live-events"
                  events={events}
                  setEvents={setEvents}
                  courses={courses}
                  setCourses={setCourses}
                />
              }
            />
            <Route
              path="/rsg-club/featured-courses"
              element={
                <RsgClubView
                  section="featured-courses"
                  events={events}
                  setEvents={setEvents}
                  courses={courses}
                  setCourses={setCourses}
                />
              }
            />
            <Route
              path="/rsg-club/events/:eventId"
              element={
                <LiveEventDetailView
                  events={events}
                  onUpdateEvent={handleUpdateEvent}
                />
              }
            />
            <Route
              path="/rsg-club/courses/:courseId"
              element={
                <CourseDetailView
                  courses={courses}
                  events={events}
                  onUpdateCourse={handleUpdateCourse}
                />
              }
            />
            <Route
              path="/admin-profile"
              element={
                <AdminProfileView
                  adminUser={adminUser}
                  onUpdateAdminUser={setAdminUser}
                />
              }
            />
            <Route
              path="/users"
              element={
                <UsersView
                  users={users}
                  searchQuery={searchQuery}
                  activeRole={activeRole}
                  onChangeActiveRole={setActiveRole}
                  onOpenAddUser={() => setShowAddUserModal(true)}
                  onUpdateUser={handleUpdateUser}
                  onToggleUserStatus={handleToggleUserStatus}
                  onDeleteUser={handleDeleteUser}
                />
              }
            />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Right Slide-Over Drawer: Add Pro Shop Product */}
      {showAddProductModal && (
        <SideDrawer
          badge="NEW PRODUCT"
          subtitleBadge="PRO SHOP CATALOG"
          title="Add Pro Shop Product"
          subtitle="Catalog a new simulator studio, launch monitor, enclosure or gear item."
          onClose={() => setShowAddProductModal(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-product-form"
                className="glass-btn glass-btn-primary px-4 py-2 text-sm"
              >
                <Check className="w-3.5 h-3.5" />
                Save to Catalog
              </button>
            </>
          }
        >
          <form id="add-product-form" onSubmit={handleCreateProduct} className="space-y-4">
            <div className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              PRODUCT INFORMATION
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={newProdTitle}
                onChange={(e) => setNewProdTitle(e.target.value)}
                placeholder="e.g. RSG Pro Studio | Tour Bay"
                className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Category *
                </label>
                <select
                  value={newProdCat}
                  onChange={(e) => setNewProdCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="Studios">Studios</option>
                  <option value="Monitors">Monitors</option>
                  <option value="Bays">Bays</option>
                  <option value="Gear">Gear</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Price (USD) *
                </label>
                <input
                  type="number"
                  required
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                Initial Stock Units *
              </label>
              <input
                type="number"
                required
                value={newProdStock}
                onChange={(e) => setNewProdStock(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
              />
            </div>
          </form>
        </SideDrawer>
      )}

      {/* Modal: Create Promo Coupon */}
      {showAddCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-5 relative">
            <button
              onClick={() => setShowAddCouponModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
              Create Promo Coupon
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Add a checkout promo code or service discount for the RSG Pro Shop.
            </p>
            <form onSubmit={handleCreateCoupon} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Coupon Code
                  </label>
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="e.g. SPRING20"
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] uppercase focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={newCouponType}
                    onChange={(e) => setNewCouponType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed ($)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={newCouponTitle}
                  onChange={(e) => setNewCouponTitle(e.target.value)}
                  placeholder="e.g. Spring Simulator Event"
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Value
                  </label>
                  <input
                    type="number"
                    required
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Expires
                  </label>
                  <input
                    type="text"
                    value={newCouponExpires}
                    onChange={(e) => setNewCouponExpires(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Applies To
                </label>
                <input
                  type="text"
                  value={newCouponApplies}
                  onChange={(e) => setNewCouponApplies(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCouponModal(false)}
                  className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-3.5 py-2 text-xs">
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Studio Settlement */}
      {showSettlementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-md glass-card rounded-2xl p-5 relative">
            <button
              onClick={() => setShowSettlementModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
              Record Payment Settlement
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Log a new bank wire, Affirm financing, or card order settlement.
            </p>
            <form onSubmit={handleCreateSettlement} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={newOrderCustomer}
                  onChange={(e) => setNewOrderCustomer(e.target.value)}
                  placeholder="e.g. Jordan Spieth"
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Product / Package
                </label>
                <select
                  value={newOrderProduct}
                  onChange={(e) => setNewOrderProduct(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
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
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Payment Method
                  </label>
                  <select
                    value={newOrderMethod}
                    onChange={(e) => setNewOrderMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Bank Wire">Bank Wire</option>
                    <option value="Affirm Financing">Affirm Financing</option>
                    <option value="Card">Card</option>
                    <option value="Apple Pay">Apple Pay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Amount (USD)
                  </label>
                  <input
                    type="number"
                    required
                    value={newOrderAmount}
                    onChange={(e) => setNewOrderAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSettlementModal(false)}
                  className="glass-btn glass-btn-secondary px-3.5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="glass-btn glass-btn-primary px-3.5 py-2 text-xs">
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Right Slide-Over Drawer: Add Red Stakes User */}
      {showAddUserModal && (
        <SideDrawer
          badge="NEW MEMBER"
          subtitleBadge="USERS & ACCESS"
          title="Add Red Stakes Member"
          subtitle="Provision a golfer, studio owner, swing coach, or admin account with role-based access."
          onClose={() => setShowAddUserModal(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="glass-btn glass-btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-user-form"
                className="glass-btn glass-btn-primary px-4 py-2 text-sm"
              >
                <Check className="w-3.5 h-3.5" />
                Create User
              </button>
            </>
          }
        >
          <form id="add-user-form" onSubmit={handleCreateUser} className="space-y-4">
            <div className="text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              MEMBER INFORMATION
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="e.g. Jordan Mercer"
                className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="jordan@redstakesgolf.com"
                className="w-full px-3.5 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Role
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                >
                  {Object.keys(ROLE_PERMISSIONS).map((r) => (
                    <option key={r} value={r} className="bg-[var(--bg-card-solid)]">
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Handicap Index
                </label>
                <input
                  type="text"
                  value={newUserHandicap}
                  onChange={(e) => setNewUserHandicap(e.target.value)}
                  placeholder="4.2"
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm font-mono-tech text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Club Tier / Hardware
                </label>
                <input
                  type="text"
                  value={newUserTier}
                  onChange={(e) => setNewUserTier(e.target.value)}
                  placeholder="RSG Club Lifetime"
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[var(--text-muted)] mb-1">
                  Home Studio / Bay
                </label>
                <input
                  type="text"
                  value={newUserStudio}
                  onChange={(e) => setNewUserStudio(e.target.value)}
                  placeholder="Bay 01 • Detroit Metro"
                  className="w-full px-3 py-2 rounded-xl glass-elevated text-sm text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
          </form>
        </SideDrawer>
      )}
    </div>
  );
}
