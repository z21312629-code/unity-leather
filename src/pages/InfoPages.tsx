import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Facebook,
  MapPin,
  PackageSearch,
  Phone,
  Check,
  Clock,
} from 'lucide-react';
import type { AppRoute, OrderStatus, StoreSettings } from '../types';
import {
  FUTURE_CATEGORIES_ROADMAP,
  STORE_IMAGES,
  formatBdt,
} from '../data/catalog';
import { SafeImage } from '../components/SafeImage';
import { UnityLogo } from '../components/UnityLogo';
import { StoreLocatorMap } from '../components/StoreLocatorMap';

interface InfoPageProps {
  route: AppRoute;
  settings: StoreSettings;
  onNavigate: (route: AppRoute) => void;
}

const ORDER_STEPS: OrderStatus[] = [
  'Pending Verification',
  'Confirmed',
  'Packed',
  'In Transit',
  'Delivered',
];

export const InfoPages: React.FC<InfoPageProps> = ({ route, settings, onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactSent, setContactSent] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const [trackInput, setTrackInput] = useState(
    route.name === 'track-order' && route.orderId ? route.orderId : 'UL-SAMPLE-1001'
  );
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [trackError, setTrackError] = useState('');

  const lookupOrder = async (orderId: string) => {
    setTrackError('');
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderId.trim())}`);
      if (!res.ok) {
        setTrackedOrder(null);
        setTrackError('Order ID not found. Please check your order code or call ' + settings.storePhone);
        return;
      }
      const data = await res.json();
      setTrackedOrder(data.order);
    } catch {
      setTrackError('Unable to check order status right now.');
    }
  };

  useEffect(() => {
    if (route.name === 'track-order') {
      const id = route.orderId || trackInput;
      setTrackInput(id);
      lookupOrder(id);
    }
  }, [route]);

  if (route.name === 'about') {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
              Barishal, Bangladesh
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#24150F] leading-tight">
              About Unity Leather
            </h1>
            <p className="text-sm sm:text-base text-[#382318] leading-relaxed">
              Located at {settings.storeAddress}, Unity Leather serves men seeking refined,
              dependable leather footwear at honest everyday prices.
            </p>
            <p className="text-sm text-[#382318]/90 leading-relaxed">
              {settings.brandStorySummary} While our active collection focuses on men’s formal,
              casual, boot, sandal, and slipper lines, we evaluate future expansion into women’s
              footwear and additional daily silhouettes carefully over time.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] bg-[#24150F] border border-[#E9DFD1] overflow-hidden">
            <SafeImage
              src={STORE_IMAGES.craftsmanship}
              alt="Unity Leather craftsmanship workbench"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <section className="bg-white border border-[#E9DFD1] p-7 sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24150F]">
            Categories Under Future Evaluation
          </h2>
          <p className="mt-2 text-sm text-[#382318]/80 max-w-2xl">
            In addition to our 8 active footwear categories, Unity Leather evaluates new styles
            based on Barishal and nationwide customer demand before adding inventory.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FUTURE_CATEGORIES_ROADMAP.map((cat) => (
              <div key={cat.id} className="p-4 bg-[#F7F3EC] border border-[#E9DFD1]">
                <div className="text-[11px] uppercase tracking-wider text-[#B58A4A] font-medium">
                  {cat.evaluationStage}
                </div>
                <div className="mt-1 font-display text-lg font-semibold text-[#24150F]">
                  {cat.name}
                </div>
                <p className="mt-1 text-xs text-[#382318]/75">{cat.notes}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (route.name === 'contact') {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
                Showroom & Support
              </div>
              <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#24150F]">
                Contact Unity Leather
              </h1>
            </div>

            <div className="bg-white border border-[#E9DFD1] p-6 space-y-4 text-sm text-[#382318]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B58A4A] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#24150F]">Physical Store</div>
                  <div>{settings.storeAddress}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#B58A4A] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#24150F]">Phone / Order Inquiry</div>
                  <div className="tabular-nums">{settings.storePhone}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#B58A4A] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#24150F]">Store Hours</div>
                  <div>{settings.storeHours}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Facebook className="w-4 h-4 text-[#B58A4A] mt-1 shrink-0" />
                <div>
                  <div className="font-semibold text-[#24150F]">Official Facebook Page</div>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#B58A4A]"
                  >
                    facebook.com/unityleather3
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E9DFD1] p-7 sm:p-9">
            <h2 className="font-display text-2xl font-semibold text-[#24150F] mb-4">
              Send a Store Inquiry
            </h2>
            {contactSent ? (
              <div className="p-5 bg-[#F7F3EC] border border-[#B58A4A] text-sm text-[#24150F] flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#B58A4A]" />
                <span>
                  Your message has been saved to our store desk. For immediate sizing or stock
                  confirmation, call {settings.storePhone}.
                </span>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: contactName,
                      phone: contactPhone,
                      subject: contactSubject,
                      message: contactMessage,
                    }),
                  });
                  setContactSent(true);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your Name"
                    className="bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Mobile Number (01XXXXXXXXX)"
                    className="bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="Subject (Size inquiry, Bulk order, Exchange...)"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can our Barishal showroom team help you?"
                  className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="px-7 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-10">
          <StoreLocatorMap settings={settings} />
        </div>
      </div>
    );
  }

  if (route.name === 'track-order') {
    const activeIdx = trackedOrder ? ORDER_STEPS.indexOf(trackedOrder.status) : -1;

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
            Shipment Status
          </div>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#24150F]">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#382318]/80">
            Enter your Unity Leather Order ID (try <span className="font-mono">UL-SAMPLE-1001</span>{' '}
            or an order placed at checkout).
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupOrder(trackInput);
          }}
          className="flex flex-col sm:flex-row gap-3 bg-white border border-[#E9DFD1] p-4"
        >
          <div className="flex-1 flex items-center gap-2.5 px-2">
            <PackageSearch className="w-4 h-4 text-[#B58A4A]" />
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="Enter Order ID (e.g. UL-SAMPLE-1001)"
              className="w-full text-sm font-mono text-[#24150F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
          >
            Check Status
          </button>
        </form>

        {trackedOrder ? (
          <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E9DFD1]">
              <div>
                <div className="font-mono text-base font-semibold text-[#24150F]">
                  {trackedOrder.id}
                </div>
                <div className="text-xs text-[#382318]/75">
                  {trackedOrder.customerName} · {trackedOrder.district} · {trackedOrder.createdAt}
                </div>
              </div>
              <div className="text-sm font-semibold tabular-nums text-[#24150F]">
                {formatBdt(trackedOrder.totalBdt)}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {ORDER_STEPS.map((step, idx) => {
                const completed = idx <= activeIdx;
                return (
                  <div
                    key={step}
                    className={`p-3 border text-xs ${
                      completed
                        ? 'border-[#24150F] bg-[#24150F] text-[#F7F3EC]'
                        : 'border-[#E9DFD1] bg-[#F7F3EC] text-[#382318]/65'
                    }`}
                  >
                    <div className="font-mono text-[10px] opacity-70">0{idx + 1}</div>
                    <div className="mt-1 font-medium">{step}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          trackError && (
            <div className="bg-white border border-[#E9DFD1] p-6 text-sm text-[#382318]">
              {trackError}
            </div>
          )
        )}
      </div>
    );
  }

  if (route.name === 'faq') {
    const faqs = [
      {
        q: 'Where is the Unity Leather physical showroom located?',
        a: `Our store is located at ${settings.storeAddress}. You can reach us at ${settings.storePhone}.`,
      },
      {
        q: 'Does Unity Leather deliver outside Barishal?',
        a: 'Yes. We provide Barishal local home delivery, free showroom pickup, and nationwide courier delivery across all 64 districts of Bangladesh.',
      },
      {
        q: 'Are Cash on Delivery and digital payments available?',
        a: `Supported payment methods currently enabled at checkout: ${settings.enabledPayments.join(', ')}.`,
      },
      {
        q: 'Are sample product prices and specifications final?',
        a: 'Sample catalog listings and illustrative prices are marked clearly. Exact stock availability and leather specifications are verified with our showroom team prior to dispatch.',
      },
    ];

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
            Customer Help
          </div>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#24150F]">
            Frequently Asked Questions
          </h1>
        </div>
        <div className="bg-white border border-[#E9DFD1] divide-y divide-[#E9DFD1]">
          {faqs.map((item, idx) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq((prev) => (prev === idx ? null : idx))}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-medium text-[#24150F]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-[#382318] leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route.name === 'design-system') {
    const tokens = [
      { name: 'Deep Espresso', hex: '#24150F', role: 'Primary Ink, Footer, High-Intent CTAs' },
      { name: 'Dark Chocolate', hex: '#382318', role: 'Secondary Dark Surfaces & Warm Copy' },
      { name: 'Antique Gold', hex: '#B58A4A', role: 'Logo Emblem, Active Borders & Accents' },
      { name: 'Warm Ivory', hex: '#F7F3EC', role: 'Primary Storefront Canvas (60%)' },
      { name: 'Soft Beige', hex: '#E9DFD1', role: 'Hairline Dividers & Image Plinths' },
      { name: 'Charcoal', hex: '#252321', role: 'Editorial Body Text' },
      { name: 'Pure White', hex: '#FFFFFF', role: 'Product Cards & Form Containers' },
    ];

    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        <div className="pb-6 border-b border-[#E9DFD1] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
              Design Documentation
            </div>
            <h1 className="mt-1 font-display text-4xl font-semibold text-[#24150F]">
              Unity Leather Design System & Brand Tokens
            </h1>
          </div>
          <UnityLogo variant="crest" />
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#24150F]">
            1. Color Palette Tokens
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tokens.map((t) => (
              <div key={t.name} className="bg-white border border-[#E9DFD1] p-4 space-y-3">
                <div className="h-20 border border-[#E9DFD1]" style={{ backgroundColor: t.hex }} />
                <div>
                  <div className="font-semibold text-sm text-[#24150F]">{t.name}</div>
                  <div className="font-mono text-xs text-[#B58A4A]">{t.hex}</div>
                  <div className="text-xs text-[#382318]/75 mt-1">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const policyContent: Record<string, { title: string; sections: { heading: string; body: string }[] }> = {
    'delivery-policy': {
      title: 'Delivery Policy',
      sections: [
        {
          heading: 'Barishal Showroom Pickup & Local Delivery',
          body: `Customers in Barishal may collect confirmed orders directly from ${settings.storeAddress} at zero delivery charge, or choose Barishal City Home Delivery (৳ ${settings.barishalDeliveryFee}).`,
        },
        {
          heading: 'Nationwide Bangladesh Courier',
          body: `Orders outside Barishal are dispatched via nationwide courier (৳ ${settings.nationwideDeliveryFee}, free above ${formatBdt(settings.freeDeliveryThreshold)}) after phone confirmation.`,
        },
      ],
    },
    'return-policy': {
      title: 'Exchange & Return Policy',
      sections: [
        {
          heading: 'Size Exchange Eligibility',
          body: 'Unused footwear in original box and unworn condition (tested indoors on clean surfaces only) may be exchanged for an alternate size, subject to stock availability.',
        },
        {
          heading: 'How to Request an Exchange',
          body: `Call our Barishal showroom at ${settings.storePhone} with your Order ID or visit ${settings.storeAddress}.`,
        },
      ],
    },
    'privacy-policy': {
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Customer Order Information',
          body: 'Recipient names, Bangladesh phone numbers, and delivery addresses are collected solely for order verification, courier dispatch, and customer support.',
        },
        {
          heading: 'Data Protection',
          body: 'Unity Leather does not sell customer contact information to third-party marketers.',
        },
      ],
    },
    terms: {
      title: 'Terms of Service',
      sections: [
        {
          heading: 'Sample Listings & Order Confirmation',
          body: 'All orders placed online undergo direct store verification for size availability and dispatch scheduling before final fulfillment.',
        },
        {
          heading: 'Pricing Currency',
          body: 'All listed prices are denominated in Bangladeshi Taka (BDT / ৳).',
        },
      ],
    },
  };

  const doc = policyContent[route.name] || policyContent.terms;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
          Unity Leather Policy
        </div>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#24150F]">{doc.title}</h1>
      </div>

      <div className="bg-white border border-[#E9DFD1] p-7 sm:p-9 space-y-6">
        {doc.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">{sec.heading}</h2>
            <p className="text-sm text-[#382318] leading-relaxed">{sec.body}</p>
          </section>
        ))}

        {(route.name === 'privacy-policy' || route.name === 'terms') && (
          <section className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Google Maps Platform Integration
            </h2>
            <p className="text-sm text-[#382318] leading-relaxed">
              Our showroom locator, address autocomplete, and directions tools integrate Google Maps
              features and content. Use of these features is subject to the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#24150F] hover:text-[#B58A4A]"
              >
                Google Maps / Google Earth Additional Terms of Service
              </a>{' '}
              and the{' '}
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-[#24150F] hover:text-[#B58A4A]"
              >
                Google Privacy Policy
              </a>
              . Device location access is only requested upon explicit user click and can be cleared
              or revoked at any time.
            </p>
          </section>
        )}

        <div className="pt-4 border-t border-[#E9DFD1]">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'contact' })}
            className="text-xs font-semibold uppercase tracking-wider text-[#24150F] underline"
          >
            Contact Showroom Support ({settings.storePhone})
          </button>
        </div>
      </div>
    </div>
  );
};
