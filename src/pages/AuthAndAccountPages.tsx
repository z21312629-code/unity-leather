import React, { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Calendar,
  CheckCircle2,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Package,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import type {
  AppRoute,
  CustomerProfile,
  OrderRecord,
  Product,
} from '../types';
import { BD_DISTRICTS, formatBdt } from '../data/catalog';
import { UnityLogo } from '../components/UnityLogo';
import { ProductCard } from '../components/ProductCard';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { GmailDesk } from '../components/GmailDesk';
import { WorkspaceOperationsDesk } from '../components/WorkspaceOperationsDesk';
import { signInWithGoogleGmail, subscribeGmailAuth } from '../lib/firebase';

interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'forgot' | 'otp';
  onLogin: (identifier: string, password: string) => Promise<void>;
  onRegister: (name: string, phone: string, email: string, password: string) => Promise<void>;
  onNavigate: (route: AppRoute) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onLogin,
  onRegister,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'otp'>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onLogin(phone, password);
      onNavigate({ name: 'account', tab: 'profile' });
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onRegister(name, phone, email, password);
      onNavigate({ name: 'account', tab: 'profile' });
    } catch (err: any) {
      setError(err?.message || 'Unable to create account.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(
      'For password resets on registered accounts, please contact our Barishal showroom at 01721700847.'
    );
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 lg:py-16">
      <div className="bg-white border border-[#E9DFD1] p-7 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <UnityLogo variant="crest" className="mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#24150F] pt-2">
            {mode === 'login' && 'Customer Sign In'}
            {mode === 'register' && 'Create Customer Account'}
            {mode === 'forgot' && 'Account Support'}
          </h1>
          <p className="text-xs text-[#382318]/80">
            Access saved Bangladesh delivery addresses, wishlist items, and your order history.
          </p>
        </div>

        <div className="grid grid-cols-2 border border-[#E9DFD1] bg-[#F7F3EC] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setNotice('');
            }}
            className={`py-2 text-xs font-semibold uppercase tracking-wider ${
              mode === 'login' ? 'bg-[#24150F] text-[#F7F3EC]' : 'text-[#382318]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setNotice('');
            }}
            className={`py-2 text-xs font-semibold uppercase tracking-wider ${
              mode === 'register' ? 'bg-[#24150F] text-[#F7F3EC]' : 'text-[#382318]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3.5 bg-[#F7F3EC] border border-[#24150F] text-xs text-[#24150F]">
            {error}
          </div>
        )}

        {notice && (
          <div className="p-3.5 bg-[#F7F3EC] border border-[#B58A4A]/60 text-xs text-[#24150F]">
            {notice}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Mobile Number or Email
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
              />
            </div>
            <div className="flex justify-end text-xs">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-[#382318] underline hover:text-[#24150F]"
              >
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-widest hover:bg-[#382318] disabled:opacity-50"
            >
              {busy ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Bangladesh Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-widest hover:bg-[#382318] disabled:opacity-50"
            >
              {busy ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Registered Mobile Number or Email
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-widest hover:bg-[#382318]"
            >
              Request Support
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full text-center text-xs text-[#382318] underline"
            >
              Back to Sign In
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#E9DFD1] space-y-3 text-center">
          <div className="text-[11px] uppercase tracking-wider text-[#382318]/70">
            Or connect with Google & Gmail
          </div>
          <div className="flex justify-center">
            <GoogleSignInButton
              disabled={busy}
              onClick={async () => {
                setError('');
                setBusy(true);
                try {
                  await signInWithGoogleGmail();
                  onNavigate({ name: 'account', tab: 'profile' });
                } catch (err: any) {
                  setError(err?.message || 'Google Sign-In failed. Please try again.');
                } finally {
                  setBusy(false);
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface AccountPageProps {
  initialTab?: 'profile' | 'orders' | 'addresses' | 'wishlist' | 'settings';
  isAuthenticated: boolean;
  customer: CustomerProfile;
  orders: OrderRecord[];
  products: Product[];
  wishlistIds: string[];
  onUpdateCustomer: (next: CustomerProfile) => Promise<void>;
  onSubmitVerifiedReview: (orderId: string, rating: number, comment: string) => Promise<void>;
  onLogout: () => void;
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  initialTab = 'profile',
  isAuthenticated,
  customer,
  orders,
  products,
  wishlistIds,
  onUpdateCustomer,
  onSubmitVerifiedReview,
  onLogout,
  onNavigate,
  onQuickView,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const [tab, setTab] = useState<'profile' | 'orders' | 'addresses' | 'wishlist' | 'gmail' | 'calendar' | 'settings'>(
    initialTab
  );
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [newAddressLabel, setNewAddressLabel] = useState('');
  const [newAddressDistrict, setNewAddressDistrict] = useState('Barishal');
  const [newAddressArea, setNewAddressArea] = useState('');
  const [newAddressLine, setNewAddressLine] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  useEffect(() => {
    return subscribeGmailAuth((u, tok) => {
      setGoogleUser(u);
      setGoogleToken(tok);
    });
  }, []);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressLabel.trim() || !newAddressLine.trim()) return;
    await onUpdateCustomer({
      ...customer,
      savedAddresses: [
        ...customer.savedAddresses,
        {
          id: `addr-${Date.now()}`,
          label: newAddressLabel.trim(),
          district: newAddressDistrict,
          area: newAddressArea.trim() || 'Central',
          address: newAddressLine.trim(),
          isDefault: customer.savedAddresses.length === 0,
        },
      ],
    });
    setNewAddressLabel('');
    setNewAddressArea('');
    setNewAddressLine('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="pb-6 border-b border-[#E9DFD1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
            Customer Portal
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
            {isAuthenticated ? `Welcome, ${customer.name}` : 'Guest Wishlist & Account'}
          </h1>
        </div>
        {isAuthenticated ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#E9DFD1] bg-white text-xs font-semibold uppercase tracking-wider text-[#382318] hover:border-[#24150F]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'auth', mode: 'login' })}
            className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
          >
            Sign In / Register
          </button>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#E9DFD1] divide-y divide-[#E9DFD1]">
          {[
            { id: 'profile' as const, label: 'Profile Overview', icon: User },
            { id: 'orders' as const, label: `My Orders (${orders.length})`, icon: Package },
            { id: 'addresses' as const, label: 'Saved Addresses', icon: MapPin },
            { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'gmail' as const, label: 'Gmail & Support', icon: Mail },
            { id: 'calendar' as const, label: 'Showroom Calendar', icon: Calendar },
            { id: 'settings' as const, label: 'Account Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSelectedOrder(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm text-left transition-colors ${
                  tab === item.id
                    ? 'bg-[#24150F] text-[#F7F3EC] font-medium'
                    : 'text-[#382318] hover:bg-[#F7F3EC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {tab === 'profile' && (
            <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
                Account Profile
              </h2>
              {!isAuthenticated ? (
                <div className="space-y-4">
                  <p className="text-sm text-[#382318]">
                    {googleUser && googleToken
                      ? `Connected with Google as ${googleUser.displayName || googleUser.email} (${googleUser.email}).`
                      : 'Sign in with your mobile account or Google to manage your orders, saved addresses, and Gmail support correspondence.'}
                  </p>
                  {!googleToken && (
                    <GoogleSignInButton
                      onClick={async () => {
                        await signInWithGoogleGmail();
                      }}
                    />
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#382318]/65">Full Name</div>
                    <div className="mt-1 font-medium text-[#24150F]">{customer.name}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#382318]/65">Phone</div>
                    <div className="mt-1 font-medium text-[#24150F] tabular-nums">{customer.phone}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#382318]/65">Email</div>
                    <div className="mt-1 font-medium text-[#24150F]">
                      {customer.email || googleUser?.email || 'Not set'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#382318]/65">Default District</div>
                    <div className="mt-1 font-medium text-[#24150F]">{customer.district}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'gmail' && <GmailDesk compact defaultQuery="Unity Leather" />}

          {tab === 'calendar' && <WorkspaceOperationsDesk compact initialSection="calendar" />}

          {tab === 'orders' && (
            <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
                {selectedOrder ? `Order ${selectedOrder.id}` : 'My Orders'}
              </h2>

              {orders.length === 0 ? (
                <p className="text-sm text-[#382318]/80">
                  No orders found for your account yet. Orders placed while signed in appear here
                  automatically.
                </p>
              ) : selectedOrder ? (
                <div className="space-y-6">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="text-xs font-semibold uppercase tracking-wider text-[#24150F] underline"
                  >
                    Back to All Orders
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F7F3EC] p-4 border border-[#E9DFD1] text-sm">
                    <div>
                      <div className="text-xs text-[#382318]/70">Status</div>
                      <div className="font-semibold text-[#24150F] mt-0.5">{selectedOrder.status}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#382318]/70">Payment</div>
                      <div className="font-semibold text-[#24150F] mt-0.5">{selectedOrder.paymentMethod}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#382318]/70">Total</div>
                      <div className="font-semibold text-[#24150F] mt-0.5 tabular-nums">
                        {formatBdt(selectedOrder.totalBdt)}
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-[#E9DFD1] border-y border-[#E9DFD1]">
                    {selectedOrder.items.map((item) => (
                      <div key={item.key} className="py-3 flex justify-between text-sm">
                        <span>
                          {item.name} (EU {item.size}, {item.color.name}) × {item.quantity}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatBdt(item.priceBdt * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {selectedOrder.status === 'Delivered' && !reviewSubmitted && (
                    <div className="p-5 bg-[#F7F3EC] border border-[#E9DFD1] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B58A4A]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Submit Verified Order Review</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <label>Rating:</label>
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="bg-white border border-[#E9DFD1] px-2.5 py-1"
                        >
                          {[5, 4, 3, 2, 1].map((r) => (
                            <option key={r} value={r}>
                              {r} / 5
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share honest feedback on fit and craftsmanship..."
                        className="w-full bg-white border border-[#E9DFD1] p-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!reviewComment.trim()) return;
                          await onSubmitVerifiedReview(
                            selectedOrder.id,
                            reviewRating,
                            reviewComment.trim()
                          );
                          setReviewSubmitted(true);
                        }}
                        className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
                      >
                        Submit for Store Verification
                      </button>
                    </div>
                  )}

                  {reviewSubmitted && (
                    <div className="p-4 bg-[#F7F3EC] border border-[#B58A4A] text-xs text-[#24150F] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#B58A4A]" />
                      <span>Review recorded and sent to Admin moderation for verified publication.</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#E9DFD1]">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-mono text-sm font-semibold text-[#24150F]">
                          {order.id}
                        </div>
                        <div className="text-xs text-[#382318]/75 mt-0.5">
                          {order.createdAt} · {order.district} · {order.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums text-[#24150F]">
                          {formatBdt(order.totalBdt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="px-3.5 py-2 border border-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#24150F] hover:text-[#F7F3EC] transition-colors"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'track-order', orderId: order.id })}
                          className="px-3.5 py-2 bg-[#F7F3EC] border border-[#E9DFD1] text-xs font-semibold uppercase tracking-wider text-[#24150F]"
                        >
                          Track
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
                Saved Bangladesh Addresses
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {customer.savedAddresses.map((addr) => (
                  <div key={addr.id} className="p-4 bg-[#F7F3EC] border border-[#E9DFD1] text-sm">
                    <div className="font-semibold text-[#24150F]">{addr.label}</div>
                    <div className="text-xs text-[#382318] mt-1">
                      {addr.address}, {addr.area}, {addr.district}
                    </div>
                  </div>
                ))}
              </div>

              {isAuthenticated && (
                <form onSubmit={handleAddAddress} className="pt-4 border-t border-[#E9DFD1] space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                    Add New Address
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={newAddressLabel}
                      onChange={(e) => setNewAddressLabel(e.target.value)}
                      placeholder="Label (Home / Office)"
                      className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    />
                    <select
                      value={newAddressDistrict}
                      onChange={(e) => setNewAddressDistrict(e.target.value)}
                      className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    >
                      {BD_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newAddressArea}
                      onChange={(e) => setNewAddressArea(e.target.value)}
                      placeholder="Area / Thana"
                      className="bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={newAddressLine}
                    onChange={(e) => setNewAddressLine(e.target.value)}
                    placeholder="Full street / building address"
                    className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
                  >
                    Save Address
                  </button>
                </form>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                Saved Wishlist
              </h2>
              {wishlistProducts.length === 0 ? (
                <div className="bg-white border border-[#E9DFD1] p-8 text-sm text-[#382318]">
                  You have not saved any footwear to your wishlist yet.
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlistProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={true}
                      onOpenProduct={(id) => onNavigate({ name: 'product', productId: id })}
                      onQuickView={onQuickView}
                      onToggleWishlist={onToggleWishlist}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
                Account Settings
              </h2>
              {isAuthenticated ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={customer.name}
                      onChange={(e) => onUpdateCustomer({ ...customer, name: e.target.value })}
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={customer.email}
                      onChange={(e) => onUpdateCustomer({ ...customer, email: e.target.value })}
                      className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#382318]">Sign in to update your customer profile.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
