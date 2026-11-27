import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Facebook,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import type {
  AppRoute,
  CategoryInfo,
  HomepageSectionConfig,
  Product,
  PromotionalOffer,
  StoreSettings,
  VerifiedReview,
} from '../types';
import { STORE_IMAGES, formatBdt } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';
import { ShieldEmblem, UnityLogo } from '../components/UnityLogo';
import { StoreLocatorMap } from '../components/StoreLocatorMap';

interface HomePageProps {
  products: Product[];
  categories: CategoryInfo[];
  homepageSections: HomepageSectionConfig[];
  offers: PromotionalOffer[];
  settings: StoreSettings;
  reviews: VerifiedReview[];
  wishlistIds: string[];
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  categories,
  homepageSections,
  offers,
  settings,
  reviews,
  wishlistIds,
  onNavigate,
  onQuickView,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [catOffset, setCatOffset] = useState(0);

  const heroSlides = [
    {
      badgeTitle: 'Premium Shoes',
      headline: settings.heroHeadline || 'Crafted for Every Step.',
      description:
        'Explore genuine leather formal oxfords, burnished loafers, tassel styles, and everyday footwear from our Barishal flagship.',
      ctaLabel: 'Shop All Products',
      route: { name: 'shop', category: 'all' } as AppRoute,
      topProduct:
        products.find((p) => p.categoryId === 'formal-shoes') || products[0],
      centerProduct:
        products.find((p) => p.categoryId === 'tassel-loafers') || products[1] || products[0],
      rightProduct:
        products.find((p) => p.categoryId === 'loafers') || products[2] || products[0],
    },
    {
      badgeTitle: 'Boots & Casuals',
      headline: 'Built for Comfort & Poise',
      description:
        'Discover Chelsea boots, stitched-welt derbies, and cross-strap leather sandals with nationwide Cash on Delivery.',
      ctaLabel: 'Shop Casual & Boots',
      route: { name: 'shop', category: 'casual-shoes' } as AppRoute,
      topProduct:
        products.find((p) => p.categoryId === 'chelsea-boots') || products[0],
      centerProduct:
        products.find((p) => p.categoryId === 'casual-shoes') || products[1] || products[0],
      rightProduct:
        products.find((p) => p.categoryId === 'leather-sandals') || products[2] || products[0],
    },
  ];

  const activeSlide = heroSlides[slideIdx];
  const featuredCategories = categories.filter((c) => c.featured && c.active);
  const publishedReviews = reviews.filter((r) => r.published);

  // Featured Categories window (5-up on desktop like the reference, step arrows if >5)
  const visibleCount = 5;
  const maxCatOffset = Math.max(0, featuredCategories.length - visibleCount);
  const clampedOffset = Math.min(catOffset, maxCatOffset);
  const displayedCategories =
    featuredCategories.length > visibleCount
      ? featuredCategories.slice(clampedOffset, clampedOffset + visibleCount)
      : featuredCategories;

  const renderProductShelf = (
    key: string,
    title: string,
    subtitle: string,
    items: Product[],
    seeMoreRoute: AppRoute,
    bgClass: string
  ) => {
    if (items.length === 0) return null;
    return (
      <section key={key} className={`${bgClass} border-b border-[#E9DFD1]`}>
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#E9DFD1]">
            <div>
              <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-[#24150F] inline-block pb-1 border-b-2 border-[#24150F]">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-[#382318]/75 mt-1">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(seeMoreRoute)}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#24150F] text-xs font-semibold uppercase tracking-wider text-[#24150F] hover:bg-[#24150F] hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
            >
              <span>See More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onOpenProduct={(id) => onNavigate({ name: 'product', productId: id })}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderSection = (section: HomepageSectionConfig, index: number) => {
    if (!section.enabled) return null;
    const bgClass = index % 2 === 0 ? 'bg-white' : 'bg-[#F7F3EC]';

    switch (section.id) {
      case 'featured-categories':
        return (
          <section key={section.id} className="bg-white border-b border-[#E9DFD1]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 lg:py-11">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-wide text-[#24150F] pb-1.5 border-b-2 border-[#24150F]">
                  {section.title}
                </h2>

                <div className="flex items-center gap-2">
                  {featuredCategories.length > visibleCount && (
                    <div className="hidden lg:flex items-center gap-1.5 mr-2">
                      <button
                        type="button"
                        disabled={clampedOffset === 0}
                        onClick={() => setCatOffset((o) => Math.max(0, o - 1))}
                        aria-label="Previous categories"
                        className="w-8 h-8 rounded-full border border-[#E9DFD1] flex items-center justify-center text-[#24150F] disabled:opacity-35 hover:border-[#B58A4A]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={clampedOffset >= maxCatOffset}
                        onClick={() => setCatOffset((o) => Math.min(maxCatOffset, o + 1))}
                        aria-label="Next categories"
                        className="w-8 h-8 rounded-full border border-[#E9DFD1] flex items-center justify-center text-[#24150F] disabled:opacity-35 hover:border-[#B58A4A]"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'shop', category: 'all' })}
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#24150F] hover:text-[#B58A4A]"
                  >
                    <span>See More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Mobile/Tablet shows all featured; Desktop shows crisp 5-card row matching reference */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:hidden gap-3 sm:gap-4">
                {featuredCategories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'shop', category: category.id })}
                    className="group rounded-xl border border-[#EFE7DA] bg-white p-2.5 text-center hover:border-[#B58A4A] hover:shadow-md transition-all flex flex-col items-center"
                  >
                    <div className="w-full aspect-square rounded-lg bg-[#FDF6EC] p-2.5 relative overflow-hidden">
                      <div className="w-5 h-5 absolute top-2 left-2 z-10 opacity-90">
                        <ShieldEmblem className="w-full h-full" />
                      </div>
                      <SafeImage
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover rounded group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className="mt-2.5 text-xs font-semibold text-[#24150F] leading-tight">
                      {category.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="hidden lg:grid grid-cols-5 gap-5">
                {displayedCategories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'shop', category: category.id })}
                    className="group rounded-xl border border-[#EFE7DA] bg-white p-3.5 text-center hover:border-[#B58A4A] hover:shadow-md transition-all flex flex-col items-center"
                  >
                    <div className="w-full aspect-[10/9] rounded-lg bg-[#FDF6EC] p-3 relative overflow-hidden">
                      <div className="w-5 h-6 absolute top-2.5 left-2.5 z-10">
                        <ShieldEmblem className="w-full h-full" />
                      </div>
                      <SafeImage
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover rounded group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className="mt-3 text-sm font-semibold text-[#24150F] leading-tight">
                      {category.name}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#382318]/65 truncate max-w-full">
                      {category.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'latest-collections':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.isNewArrival),
          { name: 'shop', category: 'new-arrivals' },
          bgClass
        );

      case 'top-selling':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.isBestSeller),
          { name: 'shop', category: 'all' },
          bgClass
        );

      case 'sandal':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.categoryId === 'leather-sandals'),
          { name: 'shop', category: 'leather-sandals' },
          bgClass
        );

      case 'loafer-tassel':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter(
            (p) => p.categoryId === 'loafers' || p.categoryId === 'tassel-loafers'
          ),
          { name: 'shop', category: 'loafers' },
          bgClass
        );

      case 'formal-shoes':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.categoryId === 'formal-shoes'),
          { name: 'shop', category: 'formal-shoes' },
          bgClass
        );

      case 'casual-shoes':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.categoryId === 'casual-shoes'),
          { name: 'shop', category: 'casual-shoes' },
          bgClass
        );

      case 'boots':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter((p) => p.categoryId === 'chelsea-boots'),
          { name: 'shop', category: 'chelsea-boots' },
          bgClass
        );

      case 'slippers-other':
        return renderProductShelf(
          section.id,
          section.title,
          section.subtitle,
          products.filter(
            (p) => p.categoryId === 'leather-slippers' || p.categoryId === 'other-footwear'
          ),
          { name: 'shop', category: 'leather-slippers' },
          bgClass
        );

      case 'promotional-offers':
        if (offers.length === 0) return null;
        return (
          <section key={section.id} className="bg-[#F7F3EC] border-b border-[#E9DFD1]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-2 gap-5">
              {offers.slice(0, 2).map((offer, idx) => (
                <div
                  key={offer.id}
                  className={`${
                    idx % 2 === 0 ? 'bg-[#24150F] border-[#382318]' : 'bg-[#382318] border-[#24150F]'
                  } text-[#F7F3EC] p-6 sm:p-8 flex flex-col justify-between gap-4 border`}
                >
                  <div>
                    <div className="text-xs uppercase tracking-widest text-[#E5B82E] font-semibold">
                      {offer.kicker}
                    </div>
                    <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-white">
                      {offer.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-[#E9DFD1]/85 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'shop', category: offer.targetCategory })}
                      className="px-5 py-2.5 bg-[#E5B82E] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#f0c748]"
                    >
                      {offer.ctaLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'brand-info':
        return (
          <section key={section.id} className="bg-white border-b border-[#E9DFD1]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs uppercase tracking-widest text-[#B58A4A] font-semibold">
                  Brand Information
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24150F]">
                  {section.title}
                </h2>
                <p className="text-sm text-[#382318] leading-relaxed">
                  {settings.brandStorySummary}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'about' })}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#24150F] underline"
                >
                  <span>Read More About Unity Leather</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="lg:col-span-5 aspect-[16/9] overflow-hidden border border-[#E9DFD1] bg-[#24150F]">
                <SafeImage
                  src={STORE_IMAGES.craftsmanship}
                  alt="Unity Leather footwear craftsmanship"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        );

      case 'outlet-info':
        return (
          <section key={section.id} className="bg-[#F7F3EC] border-b border-[#E9DFD1]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#B58A4A] font-semibold">
                  <MapPin className="w-4 h-4" />
                  <span>Physical Outlet Location</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24150F]">
                  {settings.storeName} — Barishal Showroom
                </h2>
                <p className="text-sm text-[#382318] leading-relaxed">
                  {settings.storeAddress}
                </p>
                <p className="text-xs text-[#382318]/80">
                  Open {settings.storeHours} · Phone: {settings.storePhone}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'contact' })}
                    className="px-6 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318]"
                  >
                    Visit & Plan Route
                  </button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <StoreLocatorMap
                  settings={settings}
                  compact
                  onOpenContact={() => onNavigate({ name: 'contact' })}
                />
              </div>
            </div>
          </section>
        );

      case 'contact-payment':
        return (
          <section key={section.id} className="bg-white border-b border-[#E9DFD1]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-[#F7F3EC] border border-[#E9DFD1] space-y-2">
                <Phone className="w-5 h-5 text-[#B58A4A]" />
                <h3 className="font-display text-xl font-semibold text-[#24150F]">
                  Order Hotline & Facebook
                </h3>
                <p className="text-xs text-[#382318] leading-relaxed tabular-nums">
                  Phone: {settings.storePhone}
                </p>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#24150F] underline"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>facebook.com/unityleather3</span>
                </a>
              </div>

              <div className="p-6 bg-[#F7F3EC] border border-[#E9DFD1] space-y-2">
                <Truck className="w-5 h-5 text-[#B58A4A]" />
                <h3 className="font-display text-xl font-semibold text-[#24150F]">
                  Nationwide Delivery
                </h3>
                <p className="text-xs text-[#382318] leading-relaxed tabular-nums">
                  Barishal Home Delivery ৳ {settings.barishalDeliveryFee} · Nationwide Courier ৳{' '}
                  {settings.nationwideDeliveryFee}. Free showroom pickup.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'delivery-policy' })}
                  className="text-xs font-semibold text-[#24150F] underline"
                >
                  Delivery Policy
                </button>
              </div>

              <div className="p-6 bg-[#F7F3EC] border border-[#E9DFD1] space-y-2">
                <CreditCard className="w-5 h-5 text-[#B58A4A]" />
                <h3 className="font-display text-xl font-semibold text-[#24150F]">
                  Secure Payment Channels
                </h3>
                <p className="text-xs text-[#382318] leading-relaxed">
                  Supported: {settings.enabledPayments.join(' · ')}.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'return-policy' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#24150F] underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Exchange Policy</span>
                </button>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white">
      {/* Full-Bleed Warm Studio Hero Stage Matching Reference Composition */}
      <section
        className="relative overflow-hidden border-b border-[#E9DFD1]"
        style={{
          background:
            'linear-gradient(112deg, #C79964 0%, #DFBE93 42%, #F1DFC4 76%, #E8CEAA 100%)',
        }}
      >
        {/* Subtle Horizon Studio Floor */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(247, 234, 214, 0.85) 0%, rgba(247, 234, 214, 0.25) 70%, transparent 100%)',
          }}
        />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 lg:py-8 min-h-[400px] lg:min-h-[465px] flex flex-col justify-between">
          {/* Top Row inside Hero: Left Unity Leather Badge + Right Heritage Mark */}
          <div className="flex items-center justify-between gap-4">
            <UnityLogo variant="badge" />
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#24150F]/80">
              <span>{settings.storeAddress.split(',')[0]} · Barishal</span>
            </div>
          </div>

          {/* Main Hero Showcase Grid */}
          <div className="my-4 lg:my-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Zone: Live Mobile Storefront Preview + Gold Bar + Domain Pill */}
            <div className="hidden md:flex lg:col-span-4 flex-col items-start justify-end relative pt-4">
              <div className="flex items-end">
                {/* Smartphone Mockup showing Unity Leather Mobile Shop */}
                <div className="w-40 bg-[#1B130F] rounded-[22px] p-1.5 shadow-2xl border border-[#B58A4A]/40 relative z-10">
                  <div className="bg-white rounded-[17px] overflow-hidden">
                    <div className="bg-[#24150F] px-2.5 py-1 flex items-center justify-between text-[8px] text-[#E5B82E]">
                      <img
                        src="/assets/aistudio/image_2d8689f1.png"
                        alt="Unity Leather"
                        className="h-4 w-auto object-contain"
                        draggable={false}
                      />
                      <Search className="w-2.5 h-2.5 text-white" />
                    </div>
                    <div className="p-2 bg-[#F7F3EC] space-y-1.5">
                      <div className="bg-white border border-[#E9DFD1] px-2 py-1 rounded text-[7px] text-[#382318]/70">
                        Search leather footwear...
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {products.slice(0, 4).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onNavigate({ name: 'product', productId: p.id })}
                            className="bg-white p-1 border border-[#E9DFD1] text-left hover:border-[#B58A4A]"
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-[#F7F3EC]">
                              <SafeImage
                                src={p.images[0]}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="mt-1 text-[6.5px] font-semibold text-[#24150F] truncate">
                              {p.name}
                            </div>
                          </button>
                        ))}
                      </div>
                      <div className="bg-[#E5B82E] text-[#24150F] text-[7px] font-bold text-center py-1 rounded">
                        Shop Nationwide COD
                      </div>
                    </div>
                  </div>
                </div>

                {/* Brushed Gold Accent Block */}
                <div
                  className="-ml-5 mb-2 w-20 h-32 rounded-sm shadow-2xl transform -skew-x-6 border border-[#F7E5A3]/70 relative z-20"
                  style={{
                    background:
                      'linear-gradient(135deg, #F8DF8B 0%, #D9A43B 45%, #8D621E 100%)',
                  }}
                />
              </div>

              {/* Rounded White Storefront Domain Pill */}
              <button
                type="button"
                onClick={() => onNavigate({ name: 'shop', category: 'all' })}
                className="-mt-3 relative z-30 bg-white hover:bg-[#F7F3EC] text-[#24150F] font-bold text-sm px-5 py-1.5 rounded-full shadow-lg border border-[#E9DFD1] transition-colors"
              >
                unityleather.bd
              </button>
            </div>

            {/* Center Zone: 3-Shoe Podium Display with Interactive '+' Hotspots */}
            <div className="lg:col-span-5 relative flex items-center justify-center py-2">
              <div className="relative w-full max-w-[440px] h-[270px] sm:h-[300px]">
                {/* Tall Cream Pedestal + Top Formal Shoe */}
                {activeSlide.topProduct && (
                  <div className="absolute right-10 top-0 w-44 sm:w-48 z-10">
                    <div
                      onClick={() => onQuickView(activeSlide.topProduct!)}
                      className="cursor-pointer group relative bg-white p-1.5 rounded-lg shadow-xl border border-white/90"
                    >
                      <div className="aspect-[16/10] overflow-hidden rounded bg-[#F7F3EC]">
                        <SafeImage
                          src={activeSlide.topProduct.images[0]}
                          alt={activeSlide.topProduct.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </div>
                    {/* Plinth Pillar Base */}
                    <div className="mx-3 h-12 bg-gradient-to-b from-white to-[#EAE0D0] shadow-md rounded-b-sm" />
                  </div>
                )}

                {/* Center Circular Champagne Podium + Hero Shoe */}
                {activeSlide.centerProduct && (
                  <div className="absolute left-0 sm:left-2 bottom-4 w-52 sm:w-56 z-20">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => onQuickView(activeSlide.centerProduct!)}
                        aria-label={`Quick view ${activeSlide.centerProduct.name}`}
                        className="group/spot absolute -top-3 -left-2 z-30 w-9 h-9 rounded-full bg-[#E29C28] text-white border-2 border-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span className="pointer-events-none opacity-0 group-hover/spot:opacity-100 transition-opacity absolute left-10 top-1/2 -translate-y-1/2 bg-[#24150F] text-[#F7F3EC] text-[11px] px-2.5 py-1 rounded whitespace-nowrap shadow-lg">
                          {activeSlide.centerProduct.name} · {formatBdt(activeSlide.centerProduct.priceBdt)}
                        </span>
                      </button>

                      <div
                        onClick={() => onQuickView(activeSlide.centerProduct!)}
                        className="cursor-pointer group bg-white p-2 rounded-xl shadow-2xl border border-[#E9DFD1]"
                      >
                        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F7F3EC]">
                          <SafeImage
                            src={activeSlide.centerProduct.images[0]}
                            alt={activeSlide.centerProduct.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </div>
                    </div>
                    {/* Circular Studio Podium Disk */}
                    <div className="mx-auto -mt-2 w-48 h-5 rounded-full bg-gradient-to-b from-[#F1D5AD] to-[#C89D66] shadow-lg" />
                  </div>
                )}

                {/* Lower-Right Pedestal + Loafer / Sandal */}
                {activeSlide.rightProduct && (
                  <div className="absolute right-0 bottom-2 w-44 sm:w-48 z-30">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => onQuickView(activeSlide.rightProduct!)}
                        aria-label={`Quick view ${activeSlide.rightProduct.name}`}
                        className="group/spot absolute -top-3 -right-2 z-30 w-9 h-9 rounded-full bg-[#E29C28] text-white border-2 border-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span className="pointer-events-none opacity-0 group-hover/spot:opacity-100 transition-opacity absolute right-10 top-1/2 -translate-y-1/2 bg-[#24150F] text-[#F7F3EC] text-[11px] px-2.5 py-1 rounded whitespace-nowrap shadow-lg">
                          {activeSlide.rightProduct.name} · {formatBdt(activeSlide.rightProduct.priceBdt)}
                        </span>
                      </button>

                      <div
                        onClick={() => onQuickView(activeSlide.rightProduct!)}
                        className="cursor-pointer group bg-white p-1.5 rounded-xl shadow-2xl border border-[#E9DFD1]"
                      >
                        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F7F3EC]">
                          <SafeImage
                            src={activeSlide.rightProduct.images[0]}
                            alt={activeSlide.rightProduct.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="mx-3 -mt-1 h-4 bg-gradient-to-b from-white to-[#E6DCCB] shadow-md rounded-b-sm" />
                  </div>
                )}
              </div>
            </div>

            {/* Right Zone: Gold "Premium Shoes" Highlight + Concise Copy + Shop CTA */}
            <div className="lg:col-span-3 flex flex-col items-start lg:items-start text-left space-y-3">
              <div className="inline-block bg-[#E29C28] text-white font-bold text-lg sm:text-xl px-4 py-1.5 rounded-md shadow-sm">
                {activeSlide.badgeTitle}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24150F] leading-tight">
                {activeSlide.headline}
              </h1>

              <p className="text-xs sm:text-sm text-[#24150F]/85 leading-relaxed">
                {activeSlide.description}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(activeSlide.route)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors shadow-md"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E5B82E]" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom-Center Carousel Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.badgeTitle}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Show banner ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-7 bg-[#E29C28]' : 'w-3 bg-white/75 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Admin-Ordered Homepage Sections (Starts with FEATURED CATEGORIES) */}
      {homepageSections.map((section, idx) => renderSection(section, idx))}

      {/* Verified Customer Reviews (Strictly Verified-Only) */}
      <section className="bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E9DFD1]">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Verified Customer Reviews
            </h2>
            <span className="text-xs text-[#382318]/70">
              Only verified completed-order reviews are published
            </span>
          </div>

          {publishedReviews.length === 0 ? (
            <p className="mt-4 text-xs sm:text-sm text-[#382318]/80">
              No verified customer reviews have been published yet. Customers with delivered
              orders can submit verified reviews from their Account Orders page.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
              {publishedReviews.map((rev) => (
                <article key={rev.id} className="p-4 border border-[#E9DFD1] bg-[#F7F3EC] space-y-2">
                  <div className="flex items-center gap-1 text-[#B58A4A]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#B58A4A]" />
                    ))}
                  </div>
                  <p className="text-xs text-[#252321] leading-relaxed">“{rev.comment}”</p>
                  <div className="text-[11px] text-[#382318]/80">
                    {rev.customerName} · {rev.district} · Verified Order {rev.orderId}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
