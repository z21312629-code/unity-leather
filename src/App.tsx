import { useEffect, useState } from 'react';
import type {
  AppRoute,
  CartItem,
  CategoryInfo,
  Coupon,
  CustomerProfile,
  DeliveryOption,
  HomepageSectionConfig,
  OrderRecord,
  PaymentMethod,
  Product,
  ProductColor,
  PromotionalOffer,
  StoreSettings,
  VerifiedReview,
} from './types';
import {
  EXISTING_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_VERIFIED_REVIEWS,
} from './data/catalog';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage, CheckoutPage } from './pages/CartAndCheckoutPages';
import { AccountPage, AuthPage } from './pages/AuthAndAccountPages';
import { InfoPages } from './pages/InfoPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { MapsProvider } from './components/MapsProvider';
import { firebaseAuth, subscribeGmailAuth, testFirestoreConnection } from './lib/firebase';
import {
  ensureAndLoadUserFirestoreProfile,
  saveOrderToFirestore,
  subscribeUserOrdersFromFirestore,
  updateUserPrivateFirestore,
} from './services/firestoreSync';

const DEFAULT_CUSTOMER: CustomerProfile = {
  id: 'guest',
  name: 'Guest Shopper',
  phone: '',
  email: '',
  district: 'Barishal',
  savedAddresses: [],
};

const DEFAULT_SECTIONS: HomepageSectionConfig[] = [
  { id: 'featured-categories', title: 'Featured Categories', subtitle: 'Explore Unity Leather footwear collections', enabled: true },
  { id: 'latest-collections', title: 'Latest Collections', subtitle: 'Newly added sample styles', enabled: true },
  { id: 'top-selling', title: 'Top Selling', subtitle: 'Popular men’s footwear styles', enabled: true },
  { id: 'sandal', title: 'Sandals', subtitle: 'Genuine leather sandals', enabled: true },
  { id: 'loafer-tassel', title: 'Tassel & Penny Loafers', subtitle: 'Refined slip-on loafers', enabled: true },
  { id: 'formal-shoes', title: 'Formal Shoes', subtitle: 'Cap-toe oxfords and dress silhouettes', enabled: true },
  { id: 'casual-shoes', title: 'Casual Shoes', subtitle: 'Everyday smart-casual derbies', enabled: true },
  { id: 'boots', title: 'Boots', subtitle: 'Structured leather Chelsea boots', enabled: true },
  { id: 'slippers-other', title: 'Slippers & Other Footwear', subtitle: 'Leather slides and specialty pairs', enabled: true },
  { id: 'promotional-offers', title: 'Promotional Offers', subtitle: 'Current storewide offers', enabled: true },
  { id: 'brand-info', title: 'About Unity Leather', subtitle: 'Own-brand & curated footwear', enabled: true },
  { id: 'outlet-info', title: 'Outlet Location', subtitle: 'Visit Nahar Market, Barishal', enabled: true },
  { id: 'contact-payment', title: 'Contact & Secure Payment', subtitle: 'Order desk & payment methods', enabled: true },
];

export function App() {
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const [categories, setCategories] = useState<CategoryInfo[]>(EXISTING_CATEGORIES);
  const [homepageSections, setHomepageSections] =
    useState<HomepageSectionConfig[]>(DEFAULT_SECTIONS);
  const [offers, setOffers] = useState<PromotionalOffer[]>([]);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<VerifiedReview[]>(INITIAL_VERIFIED_REVIEWS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // In-memory session tokens (never persisted in localStorage)
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile>(DEFAULT_CUSTOMER);
  const [customerOrders, setCustomerOrders] = useState<OrderRecord[]>([]);

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    ((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || ''
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const refreshStorefront = async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
      if (data.homepageSections) setHomepageSections(data.homepageSections);
      if (data.offers) setOffers(data.offers);
      if (data.products) setProducts(data.products);
      if (data.coupons) setCoupons(data.coupons);
      if (data.reviews) setReviews(data.reviews);
      if (data.settings) setSettings(data.settings);
      if (data.mapsApiKey) setMapsApiKey(String(data.mapsApiKey));
    } catch {
      // Keep initial fallback state if offline
    }
  };

  useEffect(() => {
    refreshStorefront();
    void testFirestoreConnection();
  }, []);

  useEffect(() => {
    let unsubOrders: (() => void) | null = null;
    const unsubAuth = subscribeGmailAuth((fbUser) => {
      if (unsubOrders) {
        unsubOrders();
        unsubOrders = null;
      }
      if (!fbUser || !fbUser.emailVerified) return;

      void ensureAndLoadUserFirestoreProfile(fbUser, customer.district).then((priv) => {
        if (!priv) return;
        if (Array.isArray(priv.wishlistIds) && priv.wishlistIds.length > 0) {
          setWishlistIds((prev) => Array.from(new Set([...prev, ...priv.wishlistIds!])));
        }
        if (Array.isArray(priv.savedAddresses) && priv.savedAddresses.length > 0) {
          setCustomer((prev) => ({
            ...prev,
            email: prev.email || priv.email,
            phone: prev.phone || priv.phone || '',
            district: priv.district || prev.district,
            savedAddresses:
              prev.savedAddresses.length > 0 ? prev.savedAddresses : priv.savedAddresses || [],
          }));
        }
      });

      unsubOrders = subscribeUserOrdersFromFirestore(fbUser.uid, (fsOrders) => {
        if (fsOrders.length === 0) return;
        setCustomerOrders((prev) => {
          const merged = new Map<string, OrderRecord>();
          prev.forEach((o) => merged.set(o.id, o));
          fsOrders.forEach((o) => merged.set(o.id, o));
          return Array.from(merged.values());
        });
      });
    });

    return () => {
      unsubAuth();
      if (unsubOrders) unsubOrders();
    };
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute.name === 'product') {
      setRecentlyViewedIds((prev) => [
        nextRoute.productId,
        ...prev.filter((id) => id !== nextRoute.productId),
      ]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (
    product: Product,
    size: number,
    color: ProductColor,
    quantity: number,
    openDrawer = true
  ) => {
    const key = `${product.id}-${size}-${color.name}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          image: product.images[0],
          priceBdt: product.priceBdt,
          originalPriceBdt: product.originalPriceBdt,
          size,
          color,
          quantity,
        },
      ];
    });
    if (openDrawer) {
      setCartDrawerOpen(true);
    } else {
      showToast(`Added ${product.name} (EU ${size}) to cart.`);
    }
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes[Math.min(2, product.sizes.length - 1)] || product.sizes[0];
    addToCart(product, defaultSize, product.colors[0], 1, true);
  };

  const handleBuyNow = (
    product: Product,
    size: number,
    color: ProductColor,
    quantity: number
  ) => {
    addToCart(product, size, color, quantity, false);
    navigate({ name: 'checkout' });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');
      const fbUser = firebaseAuth.currentUser;
      if (fbUser && fbUser.emailVerified) {
        void updateUserPrivateFirestore(fbUser.uid, {
          email: customer.email || fbUser.email || '',
          phone: customer.phone,
          district: customer.district,
          savedAddresses: customer.savedAddresses,
          wishlistIds: next,
        });
      }
      return next;
    });
  };

  const handlePlaceOrder = async (payload: {
    customerName: string;
    phone: string;
    email?: string;
    district: string;
    area: string;
    address: string;
    notes?: string;
    deliveryOption: DeliveryOption;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    items: CartItem[];
  }): Promise<OrderRecord> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Order failed.');
    }
    setCart([]);
    setAppliedCoupon(null);
    setCustomerOrders((prev) => [data.order, ...prev]);
    if (firebaseAuth.currentUser && firebaseAuth.currentUser.emailVerified) {
      void saveOrderToFirestore(data.order);
    }
    await refreshStorefront();
    return data.order;
  };

  const handleLogin = async (identifier: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sign in failed.');
    setCustomerToken(data.token);
    setCustomer(data.customer);
    setCustomerOrders(data.orders || []);
  };

  const handleRegister = async (
    name: string,
    phone: string,
    email: string,
    password: string
  ) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed.');
    setCustomerToken(data.token);
    setCustomer(data.customer);
    setCustomerOrders(data.orders || []);
  };

  const handleUpdateCustomer = async (next: CustomerProfile) => {
    setCustomer(next);
    const fbUser = firebaseAuth.currentUser;
    if (fbUser && fbUser.emailVerified) {
      void updateUserPrivateFirestore(fbUser.uid, {
        email: next.email || fbUser.email || '',
        phone: next.phone,
        district: next.district,
        savedAddresses: next.savedAddresses,
        wishlistIds,
      });
    }
    if (!customerToken) return;
    await fetch('/api/account/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify(next),
    });
  };

  const handleSubmitReview = async (orderId: string, rating: number, comment: string) => {
    if (!customerToken) return;
    const res = await fetch('/api/account/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ orderId, rating, comment }),
    });
    if (!res.ok) {
      const data = await res.json();
      showToast(data.error || 'Unable to submit review.');
    }
  };

  const handleLogout = async () => {
    if (customerToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    }
    setCustomerToken(null);
    setCustomer(DEFAULT_CUSTOMER);
    setCustomerOrders([]);
    navigate({ name: 'home' });
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  if (route.name === 'admin') {
    return (
      <AdminDashboardPage
        initialTab={route.tab}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onRefreshStorefront={refreshStorefront}
        onNavigate={navigate}
      />
    );
  }

  const activeProduct =
    route.name === 'product'
      ? products.find((p) => p.id === route.productId) || products[0]
      : null;

  return (
    <MapsProvider apiKey={mapsApiKey} quotaExceeded={mapsQuotaExceeded}>
      <div className="min-h-screen flex flex-col bg-[#F7F3EC] text-[#252321]">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <Header
        currentRoute={route}
        settings={settings}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        isAuthenticated={Boolean(customerToken)}
        onNavigate={navigate}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      <main className="flex-1">
        {route.name === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            homepageSections={homepageSections}
            offers={offers}
            settings={settings}
            reviews={reviews}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.name === 'shop' && (
          <ShopPage
            products={products}
            categories={categories}
            initialCategory={route.category}
            initialQuery={route.query}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.name === 'product' && activeProduct && (
          <ProductDetailPage
            product={activeProduct}
            allProducts={products}
            recentlyViewedIds={recentlyViewedIds}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onAddToCart={(p, s, c, q) => addToCart(p, s, c, q, true)}
            onBuyNow={handleBuyNow}
            onToggleWishlist={handleToggleWishlist}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            onQuickView={setQuickViewProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.name === 'cart' && (
          <CartPage
            items={cart}
            coupons={coupons}
            appliedCoupon={appliedCoupon}
            settings={settings}
            onApplyCoupon={setAppliedCoupon}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onNavigate={navigate}
          />
        )}

        {route.name === 'checkout' && (
          <CheckoutPage
            items={cart}
            appliedCoupon={appliedCoupon}
            settings={settings}
            defaultCustomer={{
              name: customerToken ? customer.name : '',
              phone: customerToken ? customer.phone : '',
              email: customerToken ? customer.email : '',
              district: customer.district,
              area: customer.savedAddresses[0]?.area || '',
              address: customer.savedAddresses[0]?.address || '',
            }}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        )}

        {route.name === 'auth' && (
          <AuthPage
            initialMode={route.mode}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onNavigate={navigate}
          />
        )}

        {route.name === 'account' && (
          <AccountPage
            initialTab={route.tab}
            isAuthenticated={Boolean(customerToken)}
            customer={customer}
            orders={customerOrders}
            products={products}
            wishlistIds={wishlistIds}
            onUpdateCustomer={handleUpdateCustomer}
            onSubmitVerifiedReview={handleSubmitReview}
            onLogout={handleLogout}
            onNavigate={navigate}
            onQuickView={setQuickViewProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {(route.name === 'about' ||
          route.name === 'contact' ||
          route.name === 'faq' ||
          route.name === 'delivery-policy' ||
          route.name === 'return-policy' ||
          route.name === 'privacy-policy' ||
          route.name === 'terms' ||
          route.name === 'track-order' ||
          route.name === 'design-system') && (
          <InfoPages route={route} settings={settings} onNavigate={navigate} />
        )}
      </main>

      <Footer settings={settings} onNavigate={navigate} />

      <CartDrawer
        open={cartDrawerOpen}
        items={cart}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onNavigate={navigate}
      />

      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p, s, c, q) => addToCart(p, s, c, q, true)}
        onToggleWishlist={handleToggleWishlist}
        onViewFullDetails={(id) => navigate({ name: 'product', productId: id })}
      />

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-16 md:bottom-6 right-4 sm:right-6 z-50 bg-[#24150F] text-[#F7F3EC] border border-[#B58A4A]/60 px-4 py-3 text-xs font-medium shadow-lg"
          >
            {toastMessage}
          </div>
        )}
      </div>
    </MapsProvider>
  );
}

export default App;
