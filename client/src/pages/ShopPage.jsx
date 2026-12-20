import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../api/client.js';
import PageTransition from '../components/motion/PageTransition.jsx';
import SlidingTabs from '../components/motion/SlidingTabs.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import QuickSizeModal from '../components/product/QuickSizeModal.jsx';

const CATEGORIES = ['All', 'Outerwear', 'Tops', 'Knitwear', 'Bottoms', 'Dresses', 'Accessories'];
const GENDERS = ['All', 'Women', 'Men', 'Unisex'];
const SIZES = ['All', 'XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickAddState, setQuickAddState] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || 'All';
  const gender = searchParams.get('gender') || 'All';
  const size = searchParams.get('size') || 'All';
  const sort = searchParams.get('sort') || 'featured';
  const search = searchParams.get('search') || '';

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({ category, gender, size, sort, search })
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, gender, size, sort, search]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  function clearAll() {
    setSearchParams({}, { replace: true });
    setLocalSearch('');
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  }

  const hasFilters = category !== 'All' || gender !== 'All' || size !== 'All' || Boolean(search);

  return (
    <PageTransition className="container-page py-12 lg:py-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--line)]">
        <div>
          <p className="text-[13px] font-medium text-[var(--muted)] mb-2">Orenfold Catalog</p>
          <h1 className="text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
            {category === 'All' ? 'All garments' : category}
          </h1>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center h-11 sm:h-10 px-3 bg-[var(--surface)] border border-[var(--line)] rounded-sm focus-within:border-[var(--ink)] transition-colors w-full sm:w-[240px]"
          >
            <Search className="w-4 h-4 text-[var(--muted)] mr-2 shrink-0" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter by name or fabric…"
              className="flex-1 min-w-0 bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none"
            />
          </form>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort garments"
              className="h-11 sm:h-10 px-3 bg-[var(--bg)] border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="h-11 sm:h-10 px-3.5 border border-[var(--line-strong)] rounded-sm text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[var(--surface)] transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Category Sliding Tabs (21st.dev style, horizontal swipe on mobile) */}
      <div className="py-4 sm:py-5 border-b border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
          <SlidingTabs
            tabs={CATEGORIES}
            activeTab={category}
            onChange={(val) => updateParam('category', val)}
            layoutId="shop-category-tab"
          />
        </div>
        <span className="text-[13px] text-[var(--muted)] shrink-0 tabular-nums">
          {loading ? 'Loading…' : `${products.length} piece${products.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {/* Expandable Gender & Size Filter Panel */}
      {showFilters && (
        <div className="py-5 border-b border-[var(--line)] bg-[var(--surface)]/55 px-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-[13px] font-medium text-[var(--ink)] mb-2.5">Fit / Department</p>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateParam('gender', g)}
                  className={`h-9 px-4 rounded-sm border text-[13px] font-medium transition-colors ${
                    gender === g
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'border-[var(--line-strong)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[13px] font-medium text-[var(--ink)] mb-2.5">Size availability</p>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateParam('size', sz)}
                  className={`h-9 min-w-[44px] px-3 rounded-sm border text-[13px] font-medium transition-colors ${
                    size === sz
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'border-[var(--line-strong)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {hasFilters && (
        <div className="pt-5 flex flex-wrap items-center gap-2">
          {category !== 'All' && (
            <button
              type="button"
              onClick={() => updateParam('category', 'All')}
              className="h-8 px-3 rounded-sm bg-[var(--surface)] border border-[var(--line)] text-[13px] inline-flex items-center gap-1.5"
            >
              {category} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {gender !== 'All' && (
            <button
              type="button"
              onClick={() => updateParam('gender', 'All')}
              className="h-8 px-3 rounded-sm bg-[var(--surface)] border border-[var(--line)] text-[13px] inline-flex items-center gap-1.5"
            >
              {gender} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {size !== 'All' && (
            <button
              type="button"
              onClick={() => updateParam('size', 'All')}
              className="h-8 px-3 rounded-sm bg-[var(--surface)] border border-[var(--line)] text-[13px] inline-flex items-center gap-1.5"
            >
              Size {size} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {search && (
            <button
              type="button"
              onClick={() => updateParam('search', '')}
              className="h-8 px-3 rounded-sm bg-[var(--surface)] border border-[var(--line)] text-[13px] inline-flex items-center gap-1.5"
            >
              “{search}” <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAll}
            className="text-[13px] font-medium text-[var(--clay)] hover:underline ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Grid */}
      <div className="pt-8 sm:pt-10">
        {loading ? (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-8 sm:gap-y-10">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] bg-[var(--surface)] rounded-sm" />
                <div className="h-4 w-3/4 bg-[var(--surface)] rounded-sm" />
                <div className="h-3 w-1/3 bg-[var(--surface)] rounded-sm" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 sm:py-20 px-4 text-center border border-[var(--line)] bg-[var(--surface)]/50 rounded-sm">
            <h2 className="text-[18px] font-medium text-[var(--ink)] mb-2">
              No matching garments found
            </h2>
            <p className="text-[14px] text-[var(--muted)] mb-6">
              Try loosening your size, department, or search keyword filters.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="h-10 px-5 bg-[var(--ink)] text-[var(--bg)] text-[14px] font-medium rounded-sm"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-8 sm:gap-y-10">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickAdd={(prod, color) => setQuickAddState({ product: prod, color })}
              />
            ))}
          </div>
        )}
      </div>

      <QuickSizeModal
        product={quickAddState?.product}
        initialColor={quickAddState?.color}
        onClose={() => setQuickAddState(null)}
      />
    </PageTransition>
  );
}
