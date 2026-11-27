import React, { useEffect, useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, X } from 'lucide-react';
import type { Product, ProductColor } from '../types';
import { formatBdt } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: number, color: ProductColor, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onViewFullDetails: (productId: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onViewFullDetails,
}) => {
  const [selectedSize, setSelectedSize] = useState<number>(41);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[Math.min(2, product.sizes.length - 1)] || product.sizes[0]);
      setSelectedColor(product.colors[0]);
    }
  }, [product]);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24150F]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div className="bg-[#F7F3EC] border border-[#E9DFD1] w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:h-full bg-[#E9DFD1]">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs uppercase tracking-[0.1em] text-[#382318]/75">
                {product.categoryLabel} · {product.sourcingModel}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="w-9 h-9 flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1] transition-colors -mt-1 -mr-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2
              id="quick-view-title"
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#24150F] leading-tight"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3 tabular-nums">
              <span className="text-xl font-semibold text-[#24150F]">
                {formatBdt(product.priceBdt)}
              </span>
              {product.originalPriceBdt && product.originalPriceBdt > product.priceBdt && (
                <span className="text-sm text-[#382318]/60 line-through">
                  {formatBdt(product.originalPriceBdt)}
                </span>
              )}
              <span className="text-xs text-[#382318]/75">· {product.stockStatus}</span>
            </div>

            <p className="mt-3 text-sm text-[#382318] leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Color Selection */}
            <div className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-2">
                Shade: <span className="font-normal text-[#382318]">{activeColor.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => {
                  const active = c.name === activeColor.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1.5 text-xs border flex items-center gap-2 transition-colors ${
                        active
                          ? 'border-[#24150F] bg-white text-[#24150F] font-semibold'
                          : 'border-[#E9DFD1] bg-white/60 text-[#382318] hover:border-[#24150F]/60'
                      }`}
                    >
                      <span
                        className="w-3 h-3 border border-[#24150F]/30"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-2">
                Select Size (EU)
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-10 px-2.5 text-xs font-semibold tabular-nums border transition-colors ${
                        active
                          ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                          : 'bg-white text-[#24150F] border-[#E9DFD1] hover:border-[#24150F]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E9DFD1] space-y-2.5">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, activeColor, 1);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-11 h-11 flex items-center justify-center border border-[#24150F]/30 bg-white text-[#24150F] hover:border-[#24150F] transition-colors"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B58A4A] text-[#B58A4A]' : ''}`} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewFullDetails(product.id);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#24150F] hover:text-[#B58A4A] transition-colors"
            >
              <span>View Full Product Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
