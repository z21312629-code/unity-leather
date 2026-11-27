import React from 'react';
import { Eye, Heart, ShoppingCart } from 'lucide-react';
import type { Product } from '../types';
import { formatBdt } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onOpenProduct,
  onQuickView,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const hasDiscount =
    typeof product.originalPriceBdt === 'number' &&
    product.originalPriceBdt > product.priceBdt;

  const discountPct = hasDiscount
    ? Math.round(
        ((product.originalPriceBdt! - product.priceBdt) / product.originalPriceBdt!) * 100
      )
    : 0;

  return (
    <article className="group bg-white border border-[#E9DFD1] flex flex-col transition-all duration-200 hover:border-[#B58A4A] hover:shadow-[0_8px_24px_rgba(36,21,15,0.08)]">
      {/* Large Product Photograph */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F3EC]">
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A4A]"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Discount Badge (RS Leather BD Style) */}
        {hasDiscount && (
          <div className="absolute top-2.5 left-2.5 pointer-events-none">
            <span className="inline-block bg-[#24150F] text-[#F7F3EC] text-[11px] font-semibold px-2 py-1 tabular-nums">
              -{discountPct}%
            </span>
          </div>
        )}

        {/* Quick View & Wishlist Icons */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`w-9 h-9 flex items-center justify-center border transition-colors ${
              isWishlisted
                ? 'bg-[#24150F] border-[#24150F] text-[#B58A4A]'
                : 'bg-white/95 border-[#E9DFD1] text-[#24150F] hover:border-[#24150F]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#B58A4A]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-white/95 border border-[#E9DFD1] text-[#24150F] hover:border-[#24150F] transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info + Pricing + Direct Add to Cart */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="text-[11px] text-[#382318]/70 truncate">
            {product.categoryLabel}
          </div>
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="block text-left w-full mt-0.5 focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="text-sm sm:text-[15px] font-semibold text-[#24150F] leading-snug line-clamp-2 group-hover:text-[#382318]">
              {product.name}
            </h3>
          </button>

          {/* Current Price & Original Price */}
          <div className="mt-2 flex items-baseline gap-2 flex-wrap tabular-nums">
            <span className="text-sm sm:text-base font-bold text-[#24150F]">
              {formatBdt(product.priceBdt)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#382318]/55 line-through">
                {formatBdt(product.originalPriceBdt!)}
              </span>
            )}
          </div>
        </div>

        {/* Full-Width Add to Cart Action */}
        <button
          type="button"
          onClick={() => onQuickAdd(product)}
          className="w-full py-2.5 px-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors inline-flex items-center justify-center gap-1.5"
        >
          <ShoppingCart className="w-3.5 h-3.5 text-[#B58A4A]" />
          <span>Add to Cart</span>
        </button>
      </div>
    </article>
  );
};
