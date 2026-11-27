import React, { useState } from 'react';
import { Facebook, MapPin, Phone, ArrowUpRight, Check } from 'lucide-react';
import type { AppRoute, StoreSettings } from '../types';
import { UnityLogo } from './UnityLogo';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    });
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#24150F] text-[#F7F3EC] border-t border-[#382318] pb-16 md:pb-0">
      {/* Newsletter Band */}
      <div className="border-b border-[#382318]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-1.5">
            <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
              Unity Leather Updates
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              Receive New Collection Updates & Store Offers
            </h2>
            <p className="text-sm text-[#E9DFD1]/80 max-w-xl">
              Stay updated when new formal shoes, loafers, and seasonal arrivals reach our
              Nahar Market showroom in Barishal.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="flex items-center gap-3 p-4 bg-[#382318] border border-[#B58A4A]/40 text-sm text-[#F7F3EC]">
                <Check className="w-4 h-4 text-[#B58A4A] shrink-0" />
                <span>Thank you. Your email has been saved for Unity Leather updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 bg-[#382318] border border-[#B58A4A]/35 px-4 py-3 text-sm text-white placeholder:text-[#E9DFD1]/50 focus:outline-none focus:border-[#B58A4A]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#B58A4A] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#c89d5d] transition-colors whitespace-nowrap shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Identity & Store Details */}
        <div className="lg:col-span-4 space-y-5">
          <UnityLogo variant="crest" />
          <p className="text-sm text-[#E9DFD1]/80 leading-relaxed max-w-sm">
            {settings.brandStorySummary}
          </p>
          <div className="space-y-2.5 text-sm text-[#E9DFD1]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#B58A4A] mt-0.5 shrink-0" />
              <span>{settings.storeAddress}</span>
            </div>
            <div className="flex items-center gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 text-[#B58A4A] shrink-0" />
              <a href={`tel:${settings.storePhone}`} className="hover:text-[#B58A4A] transition-colors">
                {settings.storePhone}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Facebook className="w-4 h-4 text-[#B58A4A] shrink-0" />
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#B58A4A] transition-colors"
              >
                <span>facebook.com/unityleather3</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Shop Categories */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-display text-lg font-semibold text-white tracking-wide">
            Shop Categories
          </h3>
          <ul className="space-y-2 text-sm text-[#E9DFD1]/80">
            {[
              { label: 'All Products', cat: 'all' as const },
              { label: 'Formal Shoes', cat: 'formal-shoes' as const },
              { label: 'Loafers', cat: 'loafers' as const },
              { label: 'Tassel Loafers', cat: 'tassel-loafers' as const },
              { label: 'Casual Shoes', cat: 'casual-shoes' as const },
              { label: 'Chelsea Boots', cat: 'chelsea-boots' as const },
              { label: 'Leather Sandals', cat: 'leather-sandals' as const },
              { label: 'Leather Slippers', cat: 'leather-slippers' as const },
            ].map((item) => (
              <li key={item.cat}>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'shop', category: item.cat })}
                  className="hover:text-[#B58A4A] transition-colors text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care & Policies */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-display text-lg font-semibold text-white tracking-wide">
            Policies & Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-[#E9DFD1]/80">
            {[
              { label: 'Order Tracking', route: { name: 'track-order' } as AppRoute },
              { label: 'About Us', route: { name: 'about' } as AppRoute },
              { label: 'Contact Us', route: { name: 'contact' } as AppRoute },
              { label: 'FAQ', route: { name: 'faq' } as AppRoute },
              { label: 'Delivery Policy', route: { name: 'delivery-policy' } as AppRoute },
              { label: 'Exchange Policy', route: { name: 'return-policy' } as AppRoute },
              { label: 'Privacy Policy', route: { name: 'privacy-policy' } as AppRoute },
              { label: 'Terms of Service', route: { name: 'terms' } as AppRoute },
            ].map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="hover:text-[#B58A4A] transition-colors text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Account & Admin */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-display text-lg font-semibold text-white tracking-wide">
            Account & Admin
          </h3>
          <ul className="space-y-2 text-sm text-[#E9DFD1]/80">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'auth', mode: 'login' })}
                className="hover:text-[#B58A4A] transition-colors text-left"
              >
                Login / Register
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'account', tab: 'orders' })}
                className="hover:text-[#B58A4A] transition-colors text-left"
              >
                Customer Account
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'design-system' })}
                className="hover:text-[#B58A4A] transition-colors text-left"
              >
                Brand Guidelines
              </button>
            </li>
            <li className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'admin', tab: 'overview' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B58A4A]/50 text-xs font-semibold uppercase tracking-wider text-[#B58A4A] hover:bg-[#B58A4A] hover:text-[#24150F] transition-colors"
              >
                Admin Console
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Row */}
      <div className="border-t border-[#382318]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9DFD1]/65">
          <p>
            © {new Date().getFullYear()} {settings.storeName} · {settings.storeAddress}.
          </p>
          <p>
            Supported Payments: {settings.enabledPayments.join(' · ')}
          </p>
        </div>
      </div>
    </footer>
  );
};
