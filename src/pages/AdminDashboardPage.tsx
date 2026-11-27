import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Boxes,
  Calendar,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  Mail,
  MessageSquare,
  Package,
  Percent,
  Plus,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AdminTab,
  AppRoute,
  CategoryInfo,
  Coupon,
  CustomerProfile,
  ExistingCategoryId,
  HomepageSectionConfig,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  PromotionalOffer,
  StoreSettings,
  VerifiedReview,
} from '../types';
import { FUTURE_CATEGORIES_ROADMAP, formatBdt } from '../data/catalog';
import { UnityLogo } from '../components/UnityLogo';
import { GmailDesk, type GmailComposeDraft } from '../components/GmailDesk';
import { WorkspaceOperationsDesk } from '../components/WorkspaceOperationsDesk';

interface AdminDashboardPageProps {
  initialTab?: AdminTab;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onRefreshStorefront: () => Promise<void>;
  onNavigate: (route: AppRoute) => void;
}

const ADMIN_TABS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview & Sales', icon: LayoutDashboard },
  { id: 'homepage', label: 'Homepage Sections', icon: Layers },
  { id: 'categories', label: 'Featured Categories', icon: FolderTree },
  { id: 'products', label: 'Products & Variants', icon: Package },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'banners', label: 'Banners & Offers', icon: ImageIcon },
  { id: 'discounts', label: 'Coupons', icon: Percent },
  { id: 'reviews', label: 'Verified Reviews', icon: MessageSquare },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'gmail', label: 'Gmail Desk', icon: Mail },
  { id: 'workspace', label: 'Calendar, Sheets & Forms', icon: Calendar },
  { id: 'settings', label: 'Store, Delivery & Pay', icon: Settings },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  initialTab = 'overview',
  adminToken,
  onSetAdminToken,
  onRefreshStorefront,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [authStatus, setAuthStatus] = useState<{
    configuredByEnv: boolean;
    initialized: boolean;
    authenticated: boolean;
  } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Dashboard DB State
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [homepageSections, setHomepageSections] = useState<HomepageSectionConfig[]>([]);
  const [offers, setOffers] = useState<PromotionalOffer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  // New Product Form
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<ExistingCategoryId>('formal-shoes');
  const [newProdPrice, setNewProdPrice] = useState('4200');
  const [newProdOrigPrice, setNewProdOrigPrice] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [newProdSizes, setNewProdSizes] = useState('39,40,41,42,43,44');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editImagesText, setEditImagesText] = useState('');
  const [editSizesText, setEditSizesText] = useState('');
  const [editColorsText, setEditColorsText] = useState('');

  // New Offer Form
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDesc, setNewOfferDesc] = useState('');
  const [newOfferCat, setNewOfferCat] = useState<ExistingCategoryId | 'all'>('all');

  // New Coupon Form
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct] = useState('10');
  const [gmailDraft, setGmailDraft] = useState<GmailComposeDraft | null>(null);

  const fetchAuthStatus = async (tokenOverride?: string | null) => {
    const t = tokenOverride !== undefined ? tokenOverride : adminToken;
    const res = await fetch('/api/admin/auth-status', {
      headers: t ? { Authorization: `Bearer ${t}` } : {},
    });
    const data = await res.json();
    setAuthStatus(data);
    return data;
  };

  const loadDashboard = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        await fetchAuthStatus(null);
        return;
      }
      const data = await res.json();
      setCategories(data.categories || []);
      setHomepageSections(data.homepageSections || []);
      setOffers(data.offers || []);
      setProducts(data.products || []);
      setCoupons(data.coupons || []);
      setOrders(data.orders || []);
      setCustomers(data.customers || []);
      setReviews(data.reviews || []);
      setSettings(data.settings || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthStatus().then((st) => {
      if (st.authenticated && adminToken) {
        loadDashboard(adminToken);
      }
    });
  }, []);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  });

  const handleAdminBootstrapOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authStatus && !authStatus.initialized ? '/api/admin/bootstrap' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: passwordInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed.');
      return;
    }
    onSetAdminToken(data.token);
    setPasswordInput('');
    await fetchAuthStatus(data.token);
    await loadDashboard(data.token);
  };

  const syncAfterMutation = async () => {
    if (adminToken) await loadDashboard(adminToken);
    await onRefreshStorefront();
  };

  if (!authStatus || !authStatus.authenticated || !adminToken) {
    const isSetup = authStatus && !authStatus.initialized;
    return (
      <div className="min-h-screen bg-[#F7F3EC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E9DFD1] p-8 space-y-6">
          <div className="text-center space-y-3">
            <UnityLogo variant="crest" className="mx-auto" />
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#B58A4A] font-semibold pt-2">
              <Lock className="w-3.5 h-3.5" />
              <span>{isSetup ? 'Initial Admin Setup' : 'Store Administration'}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#24150F]">
              {isSetup ? 'Claim Admin Password' : 'Admin Console Sign In'}
            </h1>
            <p className="text-xs text-[#382318]/80 leading-relaxed">
              {isSetup
                ? 'Choose a store administrator password (minimum 6 characters) to lock and manage the Unity Leather backend.'
                : 'Enter your Unity Leather administrator password to manage catalog, homepage sections, offers, and orders.'}
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3 bg-[#F7F3EC] border border-[#24150F] text-xs text-[#24150F]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminBootstrapOrLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                {isSetup ? 'Create Admin Password' : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                minLength={isSetup ? 6 : 1}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-widest hover:bg-[#382318]"
            >
              {isSetup ? 'Set Password & Open Console' : 'Sign In to Admin'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="w-full text-center text-xs text-[#382318] underline"
          >
            Return to Unity Leather Storefront
          </button>
        </div>
      </div>
    );
  }

  const totalOrderVolume = orders.reduce((s, o) => s + o.totalBdt, 0);

  const moveSection = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= homepageSections.length) return;
    const next = [...homepageSections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setHomepageSections(next);
    await fetch('/api/admin/homepage-sections', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ sections: next }),
    });
    await onRefreshStorefront();
  };

  const toggleSectionEnabled = async (id: string) => {
    const next = homepageSections.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    setHomepageSections(next);
    await fetch('/api/admin/homepage-sections', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ sections: next }),
    });
    await onRefreshStorefront();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSizes = newProdSizes
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 35 && n <= 48);

    await fetch('/api/admin/products', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        name: newProdName.trim(),
        categoryId: newProdCategory,
        priceBdt: Number(newProdPrice) || 3500,
        originalPriceBdt: newProdOrigPrice ? Number(newProdOrigPrice) : undefined,
        images: newProdImage.trim() ? [newProdImage.trim()] : [],
        sizes: parsedSizes.length > 0 ? parsedSizes : [39, 40, 41, 42, 43, 44],
      }),
    });
    setNewProdName('');
    setNewProdOrigPrice('');
    setNewProdImage('');
    await syncAfterMutation();
  };

  const startEditingProduct = (p: Product) => {
    setEditingProduct(p);
    setEditImagesText(p.images.join(', '));
    setEditSizesText(p.sizes.join(', '));
    setEditColorsText(p.colors.map((c) => `${c.name}: ${c.hex}`).join(', '));
  };

  const handleSaveEditedProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const parsedImages = editImagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedSizes = editSizesText
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 35 && n <= 48);
    const nextSizes = parsedSizes.length > 0 ? parsedSizes : editingProduct.sizes;
    const nextSizeStock: Record<number, number> = {};
    nextSizes.forEach((sz) => {
      nextSizeStock[sz] = editingProduct.sizeStock[sz] ?? 4;
    });

    const parsedColors = editColorsText
      .split(',')
      .map((entry) => {
        const [rawName, rawHex] = entry.split(':').map((s) => s.trim());
        if (!rawName) return null;
        return {
          name: rawName,
          hex: rawHex && /^#[0-9A-Fa-f]{3,6}$/.test(rawHex) ? rawHex : '#24150F',
        };
      })
      .filter((c): c is { name: string; hex: string } => Boolean(c));

    await fetch(`/api/admin/products/${editingProduct.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({
        ...editingProduct,
        originalPriceBdt: editingProduct.originalPriceBdt ?? null,
        images: parsedImages.length > 0 ? parsedImages : editingProduct.images,
        sizes: nextSizes,
        sizeStock: nextSizeStock,
        colors: parsedColors.length > 0 ? parsedColors : editingProduct.colors,
      }),
    });
    setEditingProduct(null);
    await syncAfterMutation();
  };

  const toggleProductFlag = async (p: Product, field: 'isNewArrival' | 'isBestSeller') => {
    await fetch(`/api/admin/products/${p.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ [field]: !p[field] }),
    });
    await syncAfterMutation();
  };

  const handleSaveSettings = async (next: StoreSettings) => {
    setSettings(next);
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(next),
    });
    await onRefreshStorefront();
  };

  return (
    <div className="min-h-screen bg-[#F7F3EC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#24150F] text-[#F7F3EC] shrink-0 flex flex-col justify-between border-r border-[#382318]">
        <div>
          <div className="p-5 border-b border-[#382318] flex items-center justify-between">
            <UnityLogo variant="light" />
          </div>
          <div className="px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-[#B58A4A] border-b border-[#382318]">
            Full-Stack Store Admin
          </div>

          <nav className="p-3 space-y-0.5 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1 lg:gap-0">
            {ADMIN_TABS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#B58A4A] text-[#24150F] font-semibold'
                      : 'text-[#E9DFD1]/85 hover:bg-[#382318] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#382318] space-y-2">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#B58A4A]/50 text-xs font-semibold uppercase tracking-wider text-[#F7F3EC] hover:bg-[#382318]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={() => onSetAdminToken(null)}
            className="w-full text-center text-[11px] text-[#E9DFD1]/70 hover:text-white py-1"
          >
            Lock Admin Session
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl">
        <div className="pb-6 mb-8 border-b border-[#E9DFD1] flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
              {settings?.storeName || 'UNITY LEATHER'} · {settings?.storeAddress}
            </div>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
              {ADMIN_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          {loading && <span className="text-xs text-[#382318]">Syncing database...</span>}
        </div>

        {/* 1. Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E9DFD1] p-5">
                <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                  Total Order Volume
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-[#24150F] tabular-nums">
                  {formatBdt(totalOrderVolume)}
                </div>
                <div className="mt-1 text-xs text-[#382318]/70 tabular-nums">
                  {orders.length} persisted order(s)
                </div>
              </div>
              <div className="bg-white border border-[#E9DFD1] p-5">
                <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                  Database Products
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-[#24150F] tabular-nums">
                  {products.length}
                </div>
                <div className="mt-1 text-xs text-[#382318]/70">
                  {products.filter((p) => p.isNewArrival).length} Latest ·{' '}
                  {products.filter((p) => p.isBestSeller).length} Top Selling
                </div>
              </div>
              <div className="bg-white border border-[#E9DFD1] p-5">
                <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                  Featured Categories
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-[#24150F] tabular-nums">
                  {categories.filter((c) => c.featured).length}
                </div>
                <div className="mt-1 text-xs text-[#382318]/70">Active on homepage</div>
              </div>
              <div className="bg-white border border-[#E9DFD1] p-5">
                <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                  Registered Customers
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-[#24150F] tabular-nums">
                  {customers.length}
                </div>
                <div className="mt-1 text-xs text-[#382318]/70">Persisted accounts</div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Homepage Section Ordering */}
        {activeTab === 'homepage' && (
          <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
            <p className="text-sm text-[#382318]">
              Reorder or toggle homepage sections below. Changes immediately update the live
              Unity Leather homepage layout.
            </p>
            <div className="divide-y divide-[#E9DFD1] border border-[#E9DFD1]">
              {homepageSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#24150F]">
                      {idx + 1}. {sec.title}
                    </div>
                    <div className="text-xs text-[#382318]/75">{sec.subtitle}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      aria-label={`Move ${sec.title} up`}
                      className="w-9 h-9 border border-[#E9DFD1] flex items-center justify-center disabled:opacity-35 hover:border-[#24150F]"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === homepageSections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      aria-label={`Move ${sec.title} down`}
                      className="w-9 h-9 border border-[#E9DFD1] flex items-center justify-center disabled:opacity-35 hover:border-[#24150F]"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSectionEnabled(sec.id)}
                      className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border ${
                        sec.enabled
                          ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                          : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                      }`}
                    >
                      {sec.enabled ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Featured Categories */}
        {activeTab === 'categories' && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                Featured Categories Control
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map((c) => (
                  <div key={c.id} className="p-4 bg-[#F7F3EC] border border-[#E9DFD1] space-y-3">
                    <div>
                      <div className="font-display text-xl font-semibold text-[#24150F]">
                        {c.name}
                      </div>
                      <div className="text-xs text-[#382318]/75">{c.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/categories/${c.id}`, {
                          method: 'PUT',
                          headers: authHeaders(),
                          body: JSON.stringify({ featured: !c.featured }),
                        });
                        await syncAfterMutation();
                      }}
                      className={`w-full py-2 text-xs font-semibold uppercase tracking-wider border ${
                        c.featured
                          ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                          : 'bg-white text-[#382318] border-[#E9DFD1]'
                      }`}
                    >
                      {c.featured ? 'Featured on Home' : 'Not Featured'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                Future Categories Under Evaluation
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {FUTURE_CATEGORIES_ROADMAP.map((fc) => (
                  <div key={fc.id} className="p-4 border border-dashed border-[#B58A4A]/60 bg-[#F7F3EC]/60">
                    <div className="text-[11px] uppercase tracking-wider text-[#382318]/70">
                      {fc.evaluationStage}
                    </div>
                    <div className="font-display text-lg font-semibold text-[#24150F]">
                      {fc.name}
                    </div>
                    <p className="text-xs text-[#382318]/80 mt-1">{fc.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. Products, Images, Discounts, Latest & Top Selling Selections */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddProduct}
              className="bg-white border border-[#E9DFD1] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Unity Hand-Stitched Derby"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  Category
                </label>
                <select
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value as ExistingCategoryId)}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  Price (BDT)
                </label>
                <input
                  type="number"
                  required
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  Orig. Price (Optional)
                </label>
                <input
                  type="number"
                  value={newProdOrigPrice}
                  onChange={(e) => setNewProdOrigPrice(e.target.value)}
                  placeholder="4800"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  Image URL / Path (Optional)
                </label>
                <input
                  type="text"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  placeholder="/src/assets/images/... or https://..."
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                  EU Sizes (comma-separated)
                </label>
                <input
                  type="text"
                  value={newProdSizes}
                  onChange={(e) => setNewProdSizes(e.target.value)}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs tabular-nums"
                />
              </div>
            </form>

            {editingProduct && (
              <form
                onSubmit={handleSaveEditedProduct}
                className="bg-white border-2 border-[#B58A4A] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold text-[#24150F]">
                    Edit Product, Images & Variants: {editingProduct.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-xs underline"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={editingProduct.sku}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, sku: e.target.value })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Category
                    </label>
                    <select
                      value={editingProduct.categoryId}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          categoryId: e.target.value as ExistingCategoryId,
                        })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Sourcing Model
                    </label>
                    <select
                      value={editingProduct.sourcingModel}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          sourcingModel: e.target.value as Product['sourcingModel'],
                        })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    >
                      <option value="Unity Leather Own-Brand">Unity Leather Own-Brand</option>
                      <option value="Curated Supplier Line">Curated Supplier Line</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Current Price (BDT)
                    </label>
                    <input
                      type="number"
                      required
                      value={editingProduct.priceBdt}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          priceBdt: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Original Price (Clear to Remove Discount)
                    </label>
                    <input
                      type="number"
                      value={editingProduct.originalPriceBdt || ''}
                      placeholder="Original price (optional)"
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalPriceBdt: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Stock Status Label
                    </label>
                    <select
                      value={editingProduct.stockStatus}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stockStatus: e.target.value as Product['stockStatus'],
                        })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    >
                      <option value="Sample — Confirm at Store">Sample — Confirm at Store</option>
                      <option value="Limited Sample Sizes">Limited Sample Sizes</option>
                      <option value="Verify Availability">Verify Availability</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Gallery Image URLs (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editImagesText}
                      onChange={(e) => setEditImagesText(e.target.value)}
                      placeholder="/src/assets/images/..., https://..."
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      EU Sizes (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editSizesText}
                      onChange={(e) => setEditSizesText(e.target.value)}
                      placeholder="39, 40, 41, 42, 43, 44"
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Color Variants (Name: #Hex, comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editColorsText}
                      onChange={(e) => setEditColorsText(e.target.value)}
                      placeholder="Deep Espresso: #24150F, Dark Chocolate: #382318"
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#382318]/80 mb-1">
                      Short Description
                    </label>
                    <input
                      type="text"
                      value={editingProduct.shortDescription}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                      }
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
                >
                  Save Product & Variant Changes
                </button>
              </form>
            )}

            <div className="bg-white border border-[#E9DFD1] overflow-x-auto">
              <table className="w-full text-left text-sm tabular-nums">
                <thead className="bg-[#E9DFD1]/50 text-xs uppercase tracking-wider text-[#24150F]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price / Discount</th>
                    <th className="px-4 py-3">Latest</th>
                    <th className="px-4 py-3">Top Selling</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9DFD1]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#24150F]">{p.name}</div>
                        <div className="text-[11px] font-mono text-[#382318]/65">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">{p.categoryLabel}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold">{formatBdt(p.priceBdt)}</span>
                        {p.originalPriceBdt && (
                          <span className="ml-2 text-xs line-through text-[#382318]/55">
                            {formatBdt(p.originalPriceBdt)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, 'isNewArrival')}
                          className={`px-2.5 py-1 text-[11px] font-semibold border ${
                            p.isNewArrival
                              ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                              : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                          }`}
                        >
                          {p.isNewArrival ? 'Latest' : 'Off'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, 'isBestSeller')}
                          className={`px-2.5 py-1 text-[11px] font-semibold border ${
                            p.isBestSeller
                              ? 'bg-[#B58A4A] text-[#24150F] border-[#B58A4A]'
                              : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                          }`}
                        >
                          {p.isBestSeller ? 'Top' : 'Off'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => startEditingProduct(p)}
                          className="text-xs underline font-medium text-[#24150F]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/products/${p.id}`, {
                              method: 'DELETE',
                              headers: authHeaders(),
                            });
                            await syncAfterMutation();
                          }}
                          aria-label={`Delete ${p.name}`}
                          className="p-1 text-[#382318]/60 hover:text-[#24150F]"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. Inventory */}
        {activeTab === 'inventory' && (
          <div className="bg-white border border-[#E9DFD1] overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-[#E9DFD1]/50 uppercase tracking-wider text-[#24150F]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  {[39, 40, 41, 42, 43, 44, 45].map((s) => (
                    <th key={s} className="px-3 py-3 text-center">
                      EU {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DFD1]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-[#24150F]">{p.name}</td>
                    {[39, 40, 41, 42, 43, 44, 45].map((s) => (
                      <td key={s} className="px-2 py-2 text-center">
                        {p.sizes.includes(s) ? (
                          <input
                            type="number"
                            min={0}
                            value={p.sizeStock[s] ?? 0}
                            onChange={async (e) => {
                              const nextStock = {
                                ...p.sizeStock,
                                [s]: Math.max(0, Number(e.target.value) || 0),
                              };
                              await fetch(`/api/admin/products/${p.id}`, {
                                method: 'PUT',
                                headers: authHeaders(),
                                body: JSON.stringify({ sizeStock: nextStock }),
                              });
                              await syncAfterMutation();
                            }}
                            className="w-12 bg-[#F7F3EC] border border-[#E9DFD1] text-center py-1"
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Orders */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-[#E9DFD1] overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="bg-[#E9DFD1]/50 text-xs uppercase tracking-wider text-[#24150F]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Gmail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DFD1]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-[#24150F]">{o.id}</td>
                    <td className="px-4 py-3">
                      <div>{o.customerName}</div>
                      <div className="text-xs text-[#382318]/70">{o.phone}</div>
                    </td>
                    <td className="px-4 py-3">{o.district}</td>
                    <td className="px-4 py-3">{o.paymentMethod}</td>
                    <td className="px-4 py-3 font-semibold">{formatBdt(o.totalBdt)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/orders/${o.id}/status`, {
                            method: 'PUT',
                            headers: authHeaders(),
                            body: JSON.stringify({ status: e.target.value as OrderStatus }),
                          });
                          await syncAfterMutation();
                        }}
                        className="bg-[#F7F3EC] border border-[#E9DFD1] px-2.5 py-1.5 text-xs font-medium text-[#24150F]"
                      >
                        {(
                          [
                            'Pending Verification',
                            'Confirmed',
                            'Packed',
                            'In Transit',
                            'Delivered',
                          ] as OrderStatus[]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          const itemLines = o.items
                            .map((i) => `- ${i.name} (EU ${i.size}, ${i.color.name}) x ${i.quantity}`)
                            .join('\n');
                          setGmailDraft({
                            to: o.email || '',
                            subject: `Unity Leather Order Update — ${o.id} (${o.status})`,
                            body: `Dear ${o.customerName},\n\nThank you for shopping with Unity Leather (Nahar Market, Town Hall, Barishal).\n\nOrder ID: ${o.id}\nCurrent Status: ${o.status}\nTotal Payable: ${formatBdt(o.totalBdt)} (${o.paymentMethod})\nDelivery: ${o.deliveryOption}\n\nItems:\n${itemLines}\n\nFor assistance, call us at ${settings?.storePhone || '01721700847'}.\n\nBest regards,\nUnity Leather`,
                          });
                          setActiveTab('gmail');
                        }}
                        className="px-3 py-1.5 border border-[#E9DFD1] bg-[#F7F3EC] text-xs font-semibold text-[#24150F] hover:border-[#24150F] inline-flex items-center gap-1"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#B58A4A]" />
                        <span>Email</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 7. Customers */}
        {activeTab === 'customers' && (
          <div className="bg-white border border-[#E9DFD1] overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="bg-[#E9DFD1]/50 text-xs uppercase tracking-wider text-[#24150F]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">District</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DFD1]">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-[#382318]/75">
                      No registered customer accounts yet.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-medium text-[#24150F]">{c.name}</td>
                      <td className="px-4 py-3">{c.phone}</td>
                      <td className="px-4 py-3">{c.email || '—'}</td>
                      <td className="px-4 py-3">{c.district}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 8. Promotional Banners & Offers */}
        {activeTab === 'banners' && settings && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                Announcement & Hero Banners
              </h2>
              <label className="flex items-center gap-2 text-sm font-medium text-[#24150F]">
                <input
                  type="checkbox"
                  checked={settings.announcementEnabled}
                  onChange={(e) =>
                    handleSaveSettings({ ...settings, announcementEnabled: e.target.checked })
                  }
                  className="accent-[#24150F]"
                />
                <span>Show Announcement Bar</span>
              </label>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Announcement Text
                </label>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({ ...settings, announcementText: e.target.value })
                  }
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={settings.heroHeadline}
                  onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSaveSettings(settings)}
                className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
              >
                Save Banner Copy
              </button>
            </div>

            <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                Promotional Offers
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/offers', {
                    method: 'POST',
                    headers: authHeaders(),
                    body: JSON.stringify({
                      kicker: 'Store Offer',
                      title: newOfferTitle,
                      description: newOfferDesc,
                      targetCategory: newOfferCat,
                    }),
                  });
                  setNewOfferTitle('');
                  setNewOfferDesc('');
                  await syncAfterMutation();
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <input
                  type="text"
                  required
                  value={newOfferTitle}
                  onChange={(e) => setNewOfferTitle(e.target.value)}
                  placeholder="Offer title"
                  className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newOfferDesc}
                  onChange={(e) => setNewOfferDesc(e.target.value)}
                  placeholder="Short description"
                  className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
                <select
                  value={newOfferCat}
                  onChange={(e) => setNewOfferCat(e.target.value as ExistingCategoryId | 'all')}
                  className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                >
                  <option value="all">All Products</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
                >
                  Add Offer
                </button>
              </form>

              <div className="divide-y divide-[#E9DFD1]">
                {offers.map((off) => (
                  <div key={off.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#24150F]">{off.title}</div>
                      <div className="text-xs text-[#382318]/75">{off.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/offers/${off.id}`, {
                            method: 'PUT',
                            headers: authHeaders(),
                            body: JSON.stringify({ active: !off.active }),
                          });
                          await syncAfterMutation();
                        }}
                        className={`px-3 py-1 text-xs font-semibold border ${
                          off.active
                            ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                            : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                        }`}
                      >
                        {off.active ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/offers/${off.id}`, {
                            method: 'DELETE',
                            headers: authHeaders(),
                          });
                          await syncAfterMutation();
                        }}
                        className="p-1 text-[#382318]/60 hover:text-[#24150F]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 9. Coupons */}
        {activeTab === 'discounts' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/coupons', {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({
                    code: newCouponCode,
                    discountPercent: Number(newCouponPct) || 10,
                  }),
                });
                setNewCouponCode('');
                await syncAfterMutation();
              }}
              className="bg-white border border-[#E9DFD1] p-5 flex flex-wrap gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Coupon Code
                </label>
                <input
                  type="text"
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="EID15"
                  className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Discount %
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={50}
                  value={newCouponPct}
                  onChange={(e) => setNewCouponPct(e.target.value)}
                  className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm w-24 tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
              >
                Save Coupon
              </button>
            </form>

            <div className="bg-white border border-[#E9DFD1] divide-y divide-[#E9DFD1]">
              {coupons.map((c) => (
                <div key={c.code} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Tag className="w-4 h-4 text-[#B58A4A]" />
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#24150F]">{c.code}</div>
                      <div className="text-xs text-[#382318]/75">
                        {c.discountPercent}% off · Min {formatBdt(c.minOrderBdt)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons/${c.code}`, {
                        method: 'PUT',
                        headers: authHeaders(),
                        body: JSON.stringify({ active: !c.active }),
                      });
                      await syncAfterMutation();
                    }}
                    className={`px-3.5 py-1.5 text-xs font-semibold uppercase border ${
                      c.active
                        ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                        : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                    }`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. Verified Reviews */}
        {activeTab === 'reviews' && (
          <div className="bg-white border border-[#E9DFD1] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Verified Order Review Moderation
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#382318]/80">
                No verified reviews submitted yet. Only delivered customer orders can submit
                reviews.
              </p>
            ) : (
              <div className="divide-y divide-[#E9DFD1]">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono text-[#B58A4A]">
                        Order {rev.orderId} · {rev.rating}/5
                      </div>
                      <div className="font-semibold text-sm text-[#24150F]">
                        {rev.customerName} ({rev.district})
                      </div>
                      <p className="text-sm text-[#382318] mt-1">{rev.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/reviews/${rev.id}/publish`, {
                          method: 'PUT',
                          headers: authHeaders(),
                        });
                        await syncAfterMutation();
                      }}
                      className={`px-3.5 py-1.5 text-xs font-semibold uppercase border ${
                        rev.published
                          ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                          : 'bg-[#F7F3EC] text-[#24150F] border-[#E9DFD1]'
                      }`}
                    >
                      {rev.published ? 'Published' : 'Approve & Publish'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 11. Reports */}
        {activeTab === 'reports' && (
          <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Payment Channel Breakdown
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm tabular-nums">
              {(['Cash on Delivery', 'bKash', 'Nagad', 'Card / SSLCommerz'] as PaymentMethod[]).map(
                (pm) => {
                  const matched = orders.filter((o) => o.paymentMethod === pm);
                  const sum = matched.reduce((s, o) => s + o.totalBdt, 0);
                  return (
                    <div key={pm} className="p-4 bg-[#F7F3EC] border border-[#E9DFD1]">
                      <div className="font-semibold text-[#24150F]">{pm}</div>
                      <div className="text-xs text-[#382318]/75 mt-1">
                        {matched.length} order(s) · {formatBdt(sum)}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}

        {/* 12. Gmail Desk */}
        {activeTab === 'gmail' && (
          <GmailDesk
            initialDraft={gmailDraft}
            onClearDraft={() => setGmailDraft(null)}
          />
        )}

        {/* 12b. Google Calendar, Sheets & Forms Operations */}
        {activeTab === 'workspace' && (
          <WorkspaceOperationsDesk
            orders={orders}
            products={products}
            storeAddress={settings?.storeAddress}
          />
        )}

        {/* 13. Store Info, Payment & Delivery Settings */}
        {activeTab === 'settings' && settings && (
          <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Store Information, Delivery & Payment Config
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Store Address
                </label>
                <input
                  type="text"
                  value={settings.storeAddress}
                  onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Store Phone
                </label>
                <input
                  type="text"
                  value={settings.storePhone}
                  onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Store Hours
                </label>
                <input
                  type="text"
                  value={settings.storeHours}
                  onChange={(e) => setSettings({ ...settings, storeHours: e.target.value })}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Facebook URL
                </label>
                <input
                  type="text"
                  value={settings.facebookUrl}
                  onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E9DFD1]">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Barishal Delivery (BDT)
                </label>
                <input
                  type="number"
                  value={settings.barishalDeliveryFee}
                  onChange={(e) =>
                    setSettings({ ...settings, barishalDeliveryFee: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Nationwide Courier (BDT)
                </label>
                <input
                  type="number"
                  value={settings.nationwideDeliveryFee}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      nationwideDeliveryFee: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Free Delivery Threshold (BDT)
                </label>
                <input
                  type="number"
                  value={settings.freeDeliveryThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeDeliveryThreshold: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E9DFD1] space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider">
                Enabled Payment Methods
              </div>
              <div className="flex flex-wrap gap-3">
                {(
                  ['Cash on Delivery', 'bKash', 'Nagad', 'Card / SSLCommerz'] as PaymentMethod[]
                ).map((pm) => {
                  const enabled = settings.enabledPayments.includes(pm);
                  return (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => {
                        const next = enabled
                          ? settings.enabledPayments.filter((m) => m !== pm)
                          : [...settings.enabledPayments, pm];
                        setSettings({
                          ...settings,
                          enabledPayments: next.length > 0 ? next : ['Cash on Delivery'],
                        });
                      }}
                      className={`px-4 py-2 text-xs font-semibold border ${
                        enabled
                          ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                          : 'bg-[#F7F3EC] text-[#382318] border-[#E9DFD1]'
                      }`}
                    >
                      {pm}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSaveSettings(settings)}
              className="px-6 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
            >
              Save Store & Payment Configuration
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
