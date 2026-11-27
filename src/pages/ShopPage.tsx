import React, { useMemo, useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { AppRoute, CategoryInfo, ExistingCategoryId, Product } from '../types';
import { formatBdt } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  products: Product[];
  categories: CategoryInfo[];
  initialCategory?: ExistingCategoryId | 'new-arrivals' | 'all';
  initialQuery?: string;
  wishlistIds: string[];
  onNavigate: (route: AppRoute) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

interface FilterState {
  category: ExistingCategoryId | 'new-arrivals' | 'all';
  minPrice: number;
  maxPrice: number;
  size: number | null;
  color: string | null;
  onlyDiscounted: boolean;
  onlyConfirmable: boolean;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  categories,
  initialCategory = 'all',
  initialQuery = '',
  wishlistIds,
  onNavigate,
  onQuickView,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const [draftFilters, setDraftFilters] = useState<FilterState>({
    category: initialCategory,
    minPrice: 1000,
    maxPrice: 7000,
    size: null,
    color: null,
    onlyDiscounted: false,
    onlyConfirmable: false,
  });

  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    category: initialCategory,
    minPrice: 1000,
    maxPrice: 7000,
    size: null,
    color: null,
    onlyDiscounted: false,
    onlyConfirmable: false,
  });

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    setDraftFilters((prev) => ({ ...prev, category: initialCategory }));
    setAppliedFilters((prev) => ({ ...prev, category: initialCategory }));
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const applyFilters = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const clearFilters = () => {
    const clean: FilterState = {
      category: 'all',
      minPrice: 1000,
      maxPrice: 7000,
      size: null,
      color: null,
      onlyDiscounted: false,
      onlyConfirmable: false,
    };
    setDraftFilters(clean);
    setAppliedFilters(clean);
    setSearchQuery('');
    setSortBy('featured');
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (appliedFilters.category === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (appliedFilters.category !== 'all') {
      list = list.filter((p) => p.categoryId === appliedFilters.category);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    list = list.filter(
      (p) => p.priceBdt >= appliedFilters.minPrice && p.priceBdt <= appliedFilters.maxPrice
    );

    if (appliedFilters.size !== null) {
      list = list.filter((p) => p.sizes.includes(appliedFilters.size!));
    }

    if (appliedFilters.color) {
      list = list.filter((p) => p.colors.some((c) => c.name === appliedFilters.color));
    }

    if (appliedFilters.onlyDiscounted) {
      list = list.filter(
        (p) => typeof p.originalPriceBdt === 'number' && p.originalPriceBdt > p.priceBdt
      );
    }

    if (appliedFilters.onlyConfirmable) {
      list = list.filter((p) => p.stockStatus !== 'Verify Availability');
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.priceBdt - b.priceBdt);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.priceBdt - a.priceBdt);
    } else if (sortBy === 'discount') {
      list.sort((a, b) => {
        const da = a.originalPriceBdt ? (a.originalPriceBdt - a.priceBdt) / a.originalPriceBdt : 0;
        const db = b.originalPriceBdt ? (b.originalPriceBdt - b.priceBdt) / b.originalPriceBdt : 0;
        return db - da;
      });
    }

    return list;
  }, [products, appliedFilters, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const pagedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const headingLabel =
    appliedFilters.category === 'all'
      ? 'All Products'
      : appliedFilters.category === 'new-arrivals'
        ? 'New Arrivals'
        : categories.find((c) => c.id === appliedFilters.category)?.name || 'All Products';

  const FilterControls = (
    <div className="bg-white border border-[#E9DFD1] p-5 space-y-6">
      {/* Category Filters */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#24150F] mb-3">
          Category Filter
        </h3>
        <div className="space-y-1">
          {[
            { id: 'all' as const, label: 'All Products' },
            { id: 'new-arrivals' as const, label: 'New Arrivals' },
            ...categories.map((c) => ({ id: c.id, label: c.name })),
          ].map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2.5 py-1.5 text-sm text-[#382318] cursor-pointer hover:text-[#24150F]"
            >
              <input
                type="radio"
                name="shopCategory"
                checked={draftFilters.category === cat.id}
                onChange={() => setDraftFilters((prev) => ({ ...prev, category: cat.id }))}
                className="accent-[#24150F]"
              />
              <span className={draftFilters.category === cat.id ? 'font-semibold text-[#24150F]' : ''}>
                {cat.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-[#E9DFD1] space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#24150F]">
          Price Range (BDT)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#382318]/75 mb-1">Min ৳</label>
            <input
              type="number"
              min={0}
              max={10000}
              value={draftFilters.minPrice}
              onChange={(e) =>
                setDraftFilters((prev) => ({ ...prev, minPrice: Number(e.target.value) || 0 }))
              }
              className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-2.5 py-1.5 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#382318]/75 mb-1">Max ৳</label>
            <input
              type="number"
              min={500}
              max={15000}
              value={draftFilters.maxPrice}
              onChange={(e) =>
                setDraftFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) || 7000 }))
              }
              className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-2.5 py-1.5 text-xs tabular-nums"
            />
          </div>
        </div>
        <div className="text-[11px] text-[#382318]/75 tabular-nums">
          Range: {formatBdt(draftFilters.minPrice)} – {formatBdt(draftFilters.maxPrice)}
        </div>
      </div>

      {/* Size Filter */}
      <div className="pt-5 border-t border-[#E9DFD1]">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#24150F] mb-3">
          Size Filtering (EU)
        </h3>
        <div className="grid grid-cols-4 gap-1.5">
          {[39, 40, 41, 42, 43, 44, 45].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() =>
                setDraftFilters((prev) => ({
                  ...prev,
                  size: prev.size === size ? null : size,
                }))
              }
              className={`h-9 text-xs font-semibold tabular-nums border transition-colors ${
                draftFilters.size === size
                  ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                  : 'bg-[#F7F3EC] text-[#24150F] border-[#E9DFD1] hover:border-[#24150F]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Color Filtering */}
      <div className="pt-5 border-t border-[#E9DFD1]">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#24150F] mb-3">
          Color Filtering
        </h3>
        <div className="space-y-1.5">
          {allColors.map((c) => {
            const active = draftFilters.color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    color: prev.color === c.name ? null : c.name,
                  }))
                }
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs border text-left transition-colors ${
                  active
                    ? 'border-[#24150F] bg-[#F7F3EC] font-semibold text-[#24150F]'
                    : 'border-transparent hover:bg-[#F7F3EC]/60 text-[#382318]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 border border-[#24150F]/30 shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability & Discount Filtering */}
      <div className="pt-5 border-t border-[#E9DFD1] space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#24150F]">
          Discount & Availability
        </h3>
        <label className="flex items-center gap-2 text-sm text-[#382318] cursor-pointer">
          <input
            type="checkbox"
            checked={draftFilters.onlyDiscounted}
            onChange={(e) =>
              setDraftFilters((prev) => ({ ...prev, onlyDiscounted: e.target.checked }))
            }
            className="accent-[#24150F]"
          />
          <span>Discounted Items Only</span>
        </label>
        <label className="flex items-center gap-2 text-sm text-[#382318] cursor-pointer">
          <input
            type="checkbox"
            checked={draftFilters.onlyConfirmable}
            onChange={(e) =>
              setDraftFilters((prev) => ({ ...prev, onlyConfirmable: e.target.checked }))
            }
            className="accent-[#24150F]"
          />
          <span>Ready Sample Pairs</span>
        </label>
      </div>

      {/* Apply Filters & Clear Filters */}
      <div className="pt-4 border-t border-[#E9DFD1] space-y-2">
        <button
          type="button"
          onClick={applyFilters}
          className="w-full py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="w-full py-2.5 border border-[#24150F]/30 text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#F7F3EC] transition-colors"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Category Quick Navigation Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#E9DFD1]">
        {[
          { id: 'all' as const, label: 'All Products' },
          ...categories.map((c) => ({ id: c.id, label: c.name })),
        ].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setDraftFilters((prev) => ({ ...prev, category: cat.id }));
              setAppliedFilters((prev) => ({ ...prev, category: cat.id }));
              setPage(1);
            }}
            className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap border transition-colors ${
              appliedFilters.category === cat.id
                ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                : 'bg-white text-[#382318] border-[#E9DFD1] hover:border-[#24150F]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* All Products Header + Sort + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#24150F]">
            {headingLabel}
          </h1>
          <p className="text-xs sm:text-sm text-[#382318]/80 mt-1 tabular-nums">
            Showing {pagedProducts.length} of {filteredProducts.length} sample products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-[#382318]/60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by keyword..."
              className="w-full bg-white border border-[#E9DFD1] pl-9 pr-3 py-2 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="bg-white border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
          >
            <option value="featured">Sort by: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Best Discount</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3">{FilterControls}</aside>

        <div className="lg:col-span-9">
          {pagedProducts.length === 0 ? (
            <div className="bg-white border border-[#E9DFD1] p-12 text-center space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">
                No products match your filters
              </h2>
              <p className="text-sm text-[#382318]/80">
                Adjust your price range, size, color, or category selection and try again.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-6 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                {pagedProducts.map((product) => (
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-2 border border-[#E9DFD1] bg-white text-xs font-semibold text-[#24150F] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPage(pNum)}
                        className={`w-9 h-9 text-xs font-semibold tabular-nums border ${
                          page === pNum
                            ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                            : 'bg-white text-[#24150F] border-[#E9DFD1]'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-4 py-2 border border-[#E9DFD1] bg-white text-xs font-semibold text-[#24150F] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#24150F]/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-[#F7F3EC] h-full overflow-y-auto p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E9DFD1]">
              <h2 className="font-display text-2xl font-semibold text-[#24150F]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 flex items-center justify-center text-[#24150F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </div>
  );
};
