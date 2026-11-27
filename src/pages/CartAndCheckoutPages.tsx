import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import type {
  AppRoute,
  CartItem,
  Coupon,
  DeliveryOption,
  OrderRecord,
  PaymentMethod,
  StoreSettings,
} from '../types';
import { BD_DISTRICTS, formatBdt } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';
import { CheckoutAddressAutocomplete } from '../components/CheckoutAddressAutocomplete';

interface CartPageProps {
  items: CartItem[];
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  settings: StoreSettings;
  onApplyCoupon: (coupon: Coupon | null) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  items,
  coupons,
  appliedCoupon,
  settings,
  onApplyCoupon,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}) => {
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [couponMessage, setCouponMessage] = useState<string>('');

  const subtotal = items.reduce((s, item) => s + item.priceBdt * item.quantity, 0);
  const discountBdt = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const estimatedDelivery =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeDeliveryThreshold
        ? 0
        : settings.nationwideDeliveryFee;
  const total = Math.max(0, subtotal - discountBdt + estimatedDelivery);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    const match = coupons.find((c) => c.code === code && c.active);
    if (!match) {
      setCouponMessage('Coupon code not recognized or inactive.');
      onApplyCoupon(null);
      return;
    }
    if (subtotal < match.minOrderBdt) {
      setCouponMessage(
        `Minimum order of ${formatBdt(match.minOrderBdt)} required for ${match.code}.`
      );
      return;
    }
    onApplyCoupon(match);
    setCouponMessage(`Applied ${match.code} (${match.discountPercent}% discount).`);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="pb-6 border-b border-[#E9DFD1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
            Unity Leather Bag
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
            Shopping Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'shop', category: 'all' })}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#24150F] hover:text-[#B58A4A]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E9DFD1] p-12 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#24150F]">
            Your shopping cart is empty
          </h2>
          <p className="text-sm text-[#382318]/80 max-w-md mx-auto">
            Browse our formal shoes, loafers, casual leather shoes, Chelsea boots, and leather
            sandals to add pairs to your bag.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'shop', category: 'all' })}
            className="px-7 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
          >
            Explore Collection
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Line Items */}
          <div className="lg:col-span-8 bg-white border border-[#E9DFD1] divide-y divide-[#E9DFD1]">
            {items.map((item) => (
              <div
                key={item.key}
                className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
              >
                <div className="w-28 h-24 bg-[#E9DFD1] shrink-0 overflow-hidden border border-[#E9DFD1]">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-[#382318]/70">
                    {item.categoryLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'product', productId: item.productId })}
                    className="font-display text-xl font-semibold text-[#24150F] hover:underline text-left"
                  >
                    {item.name}
                  </button>
                  <div className="mt-1 text-xs text-[#382318]/80">
                    Size: EU {item.size} · Shade: {item.color.name}
                  </div>
                  <div className="mt-2 text-sm font-medium text-[#24150F] tabular-nums">
                    Unit Price: {formatBdt(item.priceBdt)}
                  </div>
                </div>

                <div className="flex items-center gap-5 self-stretch sm:self-center justify-between sm:justify-end">
                  <div className="inline-flex items-center border border-[#E9DFD1] bg-[#F7F3EC]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, -1)}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, 1)}
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-base font-semibold text-[#24150F] tabular-nums min-w-[84px] text-right">
                    {formatBdt(item.priceBdt * item.quantity)}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="w-9 h-9 flex items-center justify-center text-[#382318]/60 hover:text-[#24150F]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary & Coupon */}
          <aside className="lg:col-span-4 bg-white border border-[#E9DFD1] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label
                htmlFor="cart-coupon"
                className="block text-xs font-semibold uppercase tracking-wider text-[#24150F]"
              >
                Promo / Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try UNITY10"
                  className="flex-1 bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F] uppercase focus:outline-none focus:border-[#24150F]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-xs text-[#382318] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#B58A4A]" />
                  <span>{couponMessage}</span>
                </p>
              )}
            </form>

            <dl className="space-y-2.5 text-sm pt-2 border-t border-[#E9DFD1] tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[#382318]">Subtotal</dt>
                <dd className="font-medium text-[#24150F]">{formatBdt(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#382318]">Estimated Delivery</dt>
                <dd className="font-medium text-[#24150F]">
                  {estimatedDelivery === 0 ? 'Free' : formatBdt(estimatedDelivery)}
                </dd>
              </div>
              {discountBdt > 0 && (
                <div className="flex justify-between text-[#24150F]">
                  <dt>Discount ({appliedCoupon?.code})</dt>
                  <dd className="font-medium">− {formatBdt(discountBdt)}</dd>
                </div>
              )}
              <div className="pt-3 border-t border-[#E9DFD1] flex justify-between text-base font-semibold text-[#24150F]">
                <dt>Estimated Total</dt>
                <dd>{formatBdt(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigate({ name: 'checkout' })}
              className="w-full py-3.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#382318] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};

interface CheckoutPageProps {
  items: CartItem[];
  appliedCoupon: Coupon | null;
  settings: StoreSettings;
  defaultCustomer: {
    name: string;
    phone: string;
    email: string;
    district: string;
    area: string;
    address: string;
  };
  onPlaceOrder: (payload: {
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
  }) => Promise<OrderRecord>;
  onNavigate: (route: AppRoute) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  appliedCoupon,
  settings,
  defaultCustomer,
  onPlaceOrder,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState(defaultCustomer.name);
  const [phone, setPhone] = useState(defaultCustomer.phone);
  const [email, setEmail] = useState(defaultCustomer.email);
  const [district, setDistrict] = useState(defaultCustomer.district || 'Barishal');
  const [area, setArea] = useState(defaultCustomer.area);
  const [address, setAddress] = useState(defaultCustomer.address);
  const [notes, setNotes] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>(
    'Barishal City Home Delivery'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.enabledPayments[0] || 'Cash on Delivery'
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const subtotal = items.reduce((s, item) => s + item.priceBdt * item.quantity, 0);
  const discountBdt = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;

  const deliveryFeeBdt =
    deliveryOption === 'Barishal Showroom Pickup (Free)'
      ? 0
      : subtotal >= settings.freeDeliveryThreshold
        ? 0
        : deliveryOption === 'Barishal City Home Delivery'
          ? settings.barishalDeliveryFee
          : settings.nationwideDeliveryFee;

  const totalBdt = Math.max(0, subtotal - discountBdt + deliveryFeeBdt);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !phone.trim() || !area.trim() || !address.trim()) {
      setFormError('Please complete your name, phone number, area, and full delivery address.');
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 11-digit Bangladesh mobile number (e.g. 01721700847).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onPlaceOrder({
        customerName: customerName.trim(),
        phone: cleanPhone,
        email: email.trim() || undefined,
        district,
        area: area.trim(),
        address: address.trim(),
        notes: notes.trim() || undefined,
        deliveryOption,
        paymentMethod,
        couponCode: appliedCoupon?.code,
        items,
      });
      setConfirmedOrder(created);
    } catch (err: any) {
      setFormError(err?.message || 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="bg-white border border-[#E9DFD1] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 pb-6 border-b border-[#E9DFD1]">
            <CheckCircle2 className="w-8 h-8 text-[#B58A4A] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
                Order Recorded
              </div>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
                Order #{confirmedOrder.id} Confirmed
              </h1>
              <p className="mt-2 text-sm text-[#382318]">
                Thank you, {confirmedOrder.customerName}. Our Nahar Market team will confirm stock
                and dispatch details with you at{' '}
                <span className="font-semibold tabular-nums">{confirmedOrder.phone}</span>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F7F3EC] p-5 border border-[#E9DFD1]">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                Delivery Destination
              </div>
              <div className="mt-1 font-medium text-[#24150F]">
                {confirmedOrder.address}, {confirmedOrder.area}, {confirmedOrder.district}
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-[#382318]/70">
                Payment & Method
              </div>
              <div className="mt-1 font-medium text-[#24150F]">
                {confirmedOrder.paymentMethod} · {confirmedOrder.deliveryOption}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#24150F]">Items Ordered</h2>
            <div className="divide-y divide-[#E9DFD1] border-y border-[#E9DFD1]">
              {confirmedOrder.items.map((item) => (
                <div key={item.key} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-[#24150F]">{item.name}</span>{' '}
                    <span className="text-[#382318]/75">
                      (EU {item.size}, {item.color.name}) × {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold tabular-nums text-[#24150F]">
                    {formatBdt(item.priceBdt * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-base font-semibold text-[#24150F] pt-2 tabular-nums">
              <span>Total Payable</span>
              <span>{formatBdt(confirmedOrder.totalBdt)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'track-order', orderId: confirmedOrder.id })}
              className="px-6 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
            >
              Track This Order
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'shop', category: 'all' })}
              className="px-6 py-3 border border-[#24150F] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#F7F3EC]"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#24150F]">
          Your bag is empty
        </h1>
        <p className="text-sm text-[#382318]/80">
          Add at least one pair of footwear before proceeding to Bangladesh checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'shop', category: 'all' })}
          className="px-6 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
        >
          Shop Collection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="pb-6 border-b border-[#E9DFD1]">
        <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
          Bangladesh Checkout
        </div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
          Delivery & Payment Details
        </h1>
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        {/* Left Checkout Form */}
        <div className="lg:col-span-7 space-y-8">
          {formError && (
            <div
              role="alert"
              className="p-4 bg-white border border-[#24150F] text-sm text-[#24150F]"
            >
              {formError}
            </div>
          )}

          {/* Customer Contact & Address */}
          <section className="bg-white border border-[#E9DFD1] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
              1. Recipient Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                  Mobile Number (BD) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] tabular-nums focus:outline-none focus:border-[#24150F]"
                />
              </div>
            </div>

            <CheckoutAddressAutocomplete
              onSelectAddress={({ address: nextAddr, area: nextArea, district: nextDist }) => {
                setAddress(nextAddr);
                if (nextArea) setArea(nextArea);
                if (nextDist) {
                  setDistrict(nextDist);
                  if (
                    nextDist !== 'Barishal' &&
                    deliveryOption === 'Barishal City Home Delivery'
                  ) {
                    setDeliveryOption('Nationwide Bangladesh Courier');
                  }
                }
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                  District *
                </label>
                <select
                  value={district}
                  onChange={(e) => {
                    const nextDist = e.target.value;
                    setDistrict(nextDist);
                    if (nextDist !== 'Barishal' && deliveryOption === 'Barishal City Home Delivery') {
                      setDeliveryOption('Nationwide Bangladesh Courier');
                    }
                  }}
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                  Area / Thana *
                </label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Town Hall / Dhanmondi"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Full Delivery Address *
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Floor, Landmark..."
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1.5">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Fit preference, preferred delivery window..."
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
              />
            </div>
          </section>

          {/* Delivery Option */}
          <section className="bg-white border border-[#E9DFD1] p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
              2. Delivery Option
            </h2>
            <div className="space-y-2.5">
              {(
                [
                  {
                    id: 'Barishal Showroom Pickup (Free)' as DeliveryOption,
                    title: 'Collect at Barishal Showroom (Free)',
                    desc: 'Pick up at 5th Floor, Nahar Market, Town Hall, Barishal.',
                  },
                  {
                    id: 'Barishal City Home Delivery' as DeliveryOption,
                    title: `Barishal City Home Delivery (৳ ${settings.barishalDeliveryFee})`,
                    desc: 'Direct local courier delivery within Barishal Metropolitan area.',
                  },
                  {
                    id: 'Nationwide Bangladesh Courier' as DeliveryOption,
                    title: `Nationwide Bangladesh Courier (৳ ${settings.nationwideDeliveryFee})`,
                    desc: `Courier delivery across all 64 districts. Free above ${formatBdt(settings.freeDeliveryThreshold)}.`,
                  },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    deliveryOption === opt.id
                      ? 'border-[#24150F] bg-[#F7F3EC]'
                      : 'border-[#E9DFD1] hover:border-[#24150F]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryOption"
                    checked={deliveryOption === opt.id}
                    onChange={() => setDeliveryOption(opt.id)}
                    className="mt-1 accent-[#24150F]"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#24150F]">{opt.title}</div>
                    <div className="text-xs text-[#382318]/80 mt-0.5">{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Payment Option */}
          <section className="bg-white border border-[#E9DFD1] p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
              3. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {settings.enabledPayments.map((method) => (
                <label
                  key={method}
                  className={`flex items-center gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === method
                      ? 'border-[#24150F] bg-[#F7F3EC]'
                      : 'border-[#E9DFD1] hover:border-[#24150F]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-[#24150F]"
                  />
                  <span className="text-sm font-semibold text-[#24150F]">{method}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-[#382318]/75">
              Digital gateway options (bKash / Nagad / Card) are configurable in Store Settings.
              Cash on Delivery requires phone confirmation prior to dispatch.
            </p>
          </section>
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E9DFD1] p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#24150F] pb-3 border-b border-[#E9DFD1]">
            Order Summary
          </h2>

          <div className="divide-y divide-[#E9DFD1] max-h-72 overflow-y-auto">
            {items.map((item) => (
              <div key={item.key} className="py-3 flex items-center gap-3">
                <div className="w-16 h-14 bg-[#E9DFD1] shrink-0 overflow-hidden">
                  <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#24150F] truncate">{item.name}</div>
                  <div className="text-xs text-[#382318]/75">
                    EU {item.size} · {item.color.name} · Qty {item.quantity}
                  </div>
                </div>
                <div className="text-sm font-semibold tabular-nums text-[#24150F]">
                  {formatBdt(item.priceBdt * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <dl className="space-y-2.5 text-sm pt-3 border-t border-[#E9DFD1] tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#382318]">Subtotal</dt>
              <dd className="font-medium text-[#24150F]">{formatBdt(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#382318]">Delivery Fee</dt>
              <dd className="font-medium text-[#24150F]">
                {deliveryFeeBdt === 0 ? 'Free' : formatBdt(deliveryFeeBdt)}
              </dd>
            </div>
            {discountBdt > 0 && (
              <div className="flex justify-between text-[#24150F]">
                <dt>Coupon ({appliedCoupon?.code})</dt>
                <dd className="font-medium">− {formatBdt(discountBdt)}</dd>
              </div>
            )}
            <div className="pt-3 border-t border-[#E9DFD1] flex justify-between text-lg font-semibold text-[#24150F]">
              <dt>Total Payable</dt>
              <dd>{formatBdt(totalBdt)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#382318] transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting Order...' : `Place Order · ${formatBdt(totalBdt)}`}
          </button>

          <div className="flex items-center gap-2 text-xs text-[#382318]/75 justify-center pt-1">
            <ShieldCheck className="w-4 h-4 text-[#B58A4A]" />
            <span>Direct Showroom Dispatch · 01721700847</span>
          </div>
        </aside>
      </form>
    </div>
  );
};
