import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Truck,
  RefreshCw,
  Info,
} from 'lucide-react';
import type { AppRoute, Product, ProductColor } from '../types';
import { formatBdt } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  recentlyViewedIds: string[];
  wishlistIds: string[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, size: number, color: ProductColor, quantity: number) => void;
  onBuyNow: (product: Product, size: number, color: ProductColor, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: () => void;
  onQuickView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  recentlyViewedIds,
  wishlistIds,
  onNavigate,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onOpenSizeGuide,
  onQuickView,
  onQuickAdd,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number>(product.sizes[0] || 41);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[Math.min(2, product.sizes.length - 1)] || product.sizes[0]);
    setSelectedColor(product.colors[0]);
    setQuantity(1);
  }, [product]);

  const isWishlisted = wishlistIds.includes(product.id);
  const hasDiscount =
    typeof product.originalPriceBdt === 'number' &&
    product.originalPriceBdt > product.priceBdt;

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .concat(allProducts.filter((p) => p.id !== product.id && p.categoryId !== product.categoryId))
    .slice(0, 4);

  const recentlyViewed = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#382318]/75 mb-6 flex-wrap">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'home' })}
          className="hover:text-[#24150F]"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          type="button"
          onClick={() => onNavigate({ name: 'shop', category: product.categoryId })}
          className="hover:text-[#24150F]"
        >
          {product.categoryLabel}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#24150F] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] w-full bg-[#E9DFD1]/50 border border-[#E9DFD1] overflow-hidden">
            <SafeImage
              src={product.images[activeImageIdx] || product.images[0]}
              alt={`${product.name} view ${activeImageIdx + 1}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`aspect-[4/3] overflow-hidden border transition-all ${
                  activeImageIdx === idx
                    ? 'border-[#24150F] ring-1 ring-[#24150F]'
                    : 'border-[#E9DFD1] opacity-80 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={img}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Sticky Purchase Controls */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.12em] text-[#B58A4A] font-medium">
              <span>{product.categoryLabel}</span>
              <span className="font-mono text-[#382318]/65">{product.sku}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#24150F] leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3 flex-wrap tabular-nums">
              <span className="text-2xl font-semibold text-[#24150F]">
                {formatBdt(product.priceBdt)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#382318]/55 line-through">
                    {formatBdt(product.originalPriceBdt!)}
                  </span>
                  <span className="bg-[#24150F] text-[#F7F3EC] text-xs font-semibold px-2 py-0.5">
                    -
                    {Math.round(
                      ((product.originalPriceBdt! - product.priceBdt) / product.originalPriceBdt!) *
                        100
                    )}
                    %
                  </span>
                </>
              )}
            </div>

            <div className="mt-2 flex items-center gap-2 text-xs text-[#382318]/80">
              <Info className="w-3.5 h-3.5 text-[#B58A4A] shrink-0" />
              <span>
                {product.stockStatus} · {product.sourcingModel}
              </span>
            </div>
          </div>

          <p className="text-sm text-[#382318] leading-relaxed border-t border-[#E9DFD1] pt-5">
            {product.shortDescription}
          </p>

          {/* Shade Selection */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-2.5">
              Shade: <span className="font-normal text-[#382318]">{selectedColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => {
                const active = c.name === selectedColor.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3.5 py-2 text-xs border flex items-center gap-2 transition-colors ${
                      active
                        ? 'border-[#24150F] bg-[#F7F3EC] text-[#24150F] font-semibold'
                        : 'border-[#E9DFD1] bg-white text-[#382318] hover:border-[#24150F]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-[#24150F]/30"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection + Size Guide */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                Select Size (EU)
              </span>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24150F] underline underline-offset-4 hover:text-[#B58A4A]"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Guide</span>
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 text-xs font-semibold tabular-nums border transition-colors ${
                      active
                        ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                        : 'bg-white text-[#24150F] border-[#E9DFD1] hover:border-[#24150F]'
                    }`}
                  >
                    EU {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E9DFD1] bg-[#F7F3EC] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#24150F]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedSize, selectedColor, quantity)}
                className="flex-1 h-12 px-6 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#382318] transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-[#B58A4A]" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 h-12 flex items-center justify-center border transition-colors ${
                  isWishlisted
                    ? 'border-[#24150F] bg-[#24150F] text-[#B58A4A]'
                    : 'border-[#E9DFD1] bg-white text-[#24150F] hover:border-[#24150F]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B58A4A]' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, selectedSize, selectedColor, quantity)}
              className="w-full h-12 bg-[#B58A4A] text-[#24150F] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#c89d5d] transition-colors"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Delivery & Exchange Summary */}
          <div className="pt-4 border-t border-[#E9DFD1] space-y-2.5 text-xs text-[#382318]">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#B58A4A] shrink-0 mt-0.5" />
              <span>
                Barishal Showroom Pickup (Free), Barishal City Home Delivery (৳ 70), or
                Nationwide Courier (৳ 130). Cash on Delivery available.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <RefreshCw className="w-4 h-4 text-[#B58A4A] shrink-0 mt-0.5" />
              <span>
                Unused footwear eligible for size exchange under our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'return-policy' })}
                  className="underline font-medium text-[#24150F]"
                >
                  Return & Exchange Policy
                </button>
                .
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Specifications & Material Information */}
      <section className="mt-14 bg-white border border-[#E9DFD1] p-6 sm:p-8">
        <div className="max-w-3xl">
          <div className="text-xs uppercase tracking-[0.18em] text-[#B58A4A] font-medium">
            Transparent Listing Details
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#24150F]">
            Product Specifications & Verification
          </h2>
          <p className="mt-2 text-sm text-[#382318]/80">
            Unity Leather avoids unverified material claims. Exact leather grade, sole finish, and
            pair availability are verified directly with our showroom inventory prior to dispatch.
          </p>

          <dl className="mt-6 divide-y divide-[#E9DFD1] border-y border-[#E9DFD1]">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                <dt className="font-semibold text-[#24150F]">{spec.label}</dt>
                <dd className="sm:col-span-2 text-[#382318]">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold text-[#24150F] pb-4 border-b border-[#E9DFD1]">
          Related Products
        </h2>
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {relatedProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isWishlisted={wishlistIds.includes(item.id)}
              onOpenProduct={(id) => onNavigate({ name: 'product', productId: id })}
              onQuickView={onQuickView}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold text-[#24150F] pb-4 border-b border-[#E9DFD1]">
            Recently Viewed
          </h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {recentlyViewed.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onOpenProduct={(id) => onNavigate({ name: 'product', productId: id })}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
