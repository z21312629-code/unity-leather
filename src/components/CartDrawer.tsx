import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import type { AppRoute, CartItem } from '../types';
import { formatBdt } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="fixed inset-0 bg-[#24150F]/60 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-[#F7F3EC] h-full flex flex-col shadow-2xl border-l border-[#E9DFD1]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E9DFD1] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B58A4A]" />
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Shopping Cart
            </h2>
            <span className="text-xs text-[#382318]/70 tabular-nums">
              ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="w-10 h-10 flex items-center justify-center text-[#24150F] hover:bg-[#F7F3EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#B58A4A]/70 mb-3" />
              <h3 className="font-display text-2xl font-semibold text-[#24150F]">
                Your cart is currently empty
              </h3>
              <p className="mt-2 text-sm text-[#382318]/75 max-w-xs">
                Explore formal shoes, loafers, boots, and everyday leather footwear from Unity Leather.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'shop', category: 'all' });
                }}
                className="mt-6 px-6 py-3 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-[#E9DFD1] last:border-b-0"
              >
                <div className="w-24 h-20 bg-[#E9DFD1] shrink-0 overflow-hidden border border-[#E9DFD1]">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#24150F] leading-snug truncate">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#382318]/55 hover:text-[#24150F] p-1 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-xs text-[#382318]/75 mt-0.5">
                      Size EU {item.size} · {item.color.name}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#E9DFD1] bg-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#24150F] hover:bg-[#F7F3EC]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#24150F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#24150F] hover:bg-[#F7F3EC]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-sm font-semibold text-[#24150F] tabular-nums">
                      {formatBdt(item.priceBdt * item.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E9DFD1] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#382318]">Subtotal (Delivery calculated at checkout)</span>
              <span className="text-lg font-semibold text-[#24150F] tabular-nums">
                {formatBdt(subtotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'cart' });
                }}
                className="py-3 px-4 border border-[#24150F] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#F7F3EC] transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'checkout' });
                }}
                className="py-3 px-4 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full text-center text-xs text-[#382318]/80 hover:text-[#24150F] underline underline-offset-4"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
