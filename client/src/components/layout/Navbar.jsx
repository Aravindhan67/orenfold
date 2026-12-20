import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, MapPin, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatPrice } from '../../utils/currency.js';
import { detectLiveLocation } from '../../utils/location.js';
import OrenfoldLogo from '../brand/OrenfoldLogo.jsx';

const CATEGORY_RIBBON = [
  { label: 'All Deals', to: '/shop' },
  { label: 'Outerwear', to: '/shop?category=Outerwear' },
  { label: 'Tops & Shirts', to: '/shop?category=Tops' },
  { label: 'Knitwear', to: '/shop?category=Knitwear' },
  { label: 'Trousers', to: '/shop?category=Bottoms' },
  { label: 'Dresses', to: '/shop?category=Dresses' },
  { label: 'Accessories', to: '/shop?category=Accessories' },
];

function SearchDropdown({ query, results, loading, onSelectProduct, onViewAll }) {
  if (!query.trim()) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.16 }}
      className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-[var(--line-strong)] rounded-sm shadow-[0_16px_40px_rgba(24,23,21,0.14)] overflow-hidden"
      role="listbox"
      aria-label="Search suggestions"
    >
      {loading ? (
        <div className="px-4 py-4 text-[13.5px] text-[var(--muted)] flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
          Searching garments…
        </div>
      ) : results.length === 0 ? (
        <div className="px-4 py-4 text-[13.5px] text-[var(--muted)]">
          No garments matching <strong className="text-[var(--ink)]">&ldquo;{query.trim()}&rdquo;</strong>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-[var(--line)] max-h-[360px] overflow-y-auto">
            {results.map((product) => (
              <li key={product._id}>
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onSelectProduct}
                  className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[var(--bg)] transition-colors"
                >
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-10 aspect-[3/4] object-cover object-top rounded-sm bg-[var(--surface)] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-medium text-[var(--ink)] truncate">
                      {product.name}
                    </p>
                    <p className="text-[12px] text-[var(--muted)] truncate">
                      {product.category} · {product.gender}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-[13.5px] font-semibold text-[var(--ink)] block">
                      {formatPrice(product.price)}
                    </span>
                    {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
                      <span className="text-[11px] text-[var(--muted)] line-through block">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onViewAll}
            className="w-full px-4 py-2.5 bg-[#faf9f5] hover:bg-[var(--surface)] border-t border-[var(--line)] text-[13px] font-semibold text-[var(--accent)] flex items-center justify-between transition-colors"
          >
            <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </>
      )}
    </motion.div>
  );
}

export default function Navbar() {
  const { itemCount, openCart } = useCart();
  const { user, liveLocation, saveLocation } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  async function ensureCatalog() {
    if (catalogLoaded || catalogLoading) return;
    setCatalogLoading(true);
    try {
      const res = await api.getProducts();
      setCatalog(res.products || []);
      setCatalogLoaded(true);
    } catch {
      // Ignore transient network errors; submit still navigates to /shop?search=
    } finally {
      setCatalogLoading(false);
    }
  }

  useEffect(() => {
    function handleOutsideClick(e) {
      const inDesktop = desktopSearchRef.current?.contains(e.target);
      const inMobile = mobileSearchRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setSearchFocused(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setSearchFocused(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [catalog, searchTerm]);

  function submitSearch(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchFocused(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  }

  function handleSelectSuggestion() {
    setSearchFocused(false);
    setSearchTerm('');
  }

  async function handleQuickLocation() {
    setLocLoading(true);
    try {
      const detected = await detectLiveLocation();
      await saveLocation(detected);
    } catch {
      navigate('/account');
    } finally {
      setLocLoading(false);
    }
  }

  const activeCity = liveLocation?.city || liveLocation?.displayName?.split(',')[0] || '';
  const showDropdown = searchFocused && searchTerm.trim().length > 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_rgba(24,23,21,0.08)]">
      {/* Top Promo Utility Bar */}
      <div className="bg-[#181715] text-[#f6f4ef] text-[12px]">
        <div className="container-page h-8 flex items-center justify-center sm:justify-between gap-4 overflow-hidden">
          <p className="inline-flex items-center gap-1.5 font-medium truncate">
            <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
            <span>
              End of Season Sale: Up to <strong className="text-amber-300">31% OFF</strong> · Extra 10% off prepaid orders
            </span>
          </p>
          <p className="hidden sm:block text-white/75 shrink-0">
            Free Express Delivery over ₹1,999 · 7-Day Easy Returns
          </p>
        </div>
      </div>

      {/* Main Marketplace Header */}
      <div className="container-page h-[64px] sm:h-[70px] flex items-center justify-between gap-3 sm:gap-5">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center shrink-0"
          aria-label="Orenfold home"
        >
          <OrenfoldLogo tone="dark" size="md" subtext="Apparel Studio" hideSubtextOnMobile />
        </Link>

        {/* Live Location Button (Desktop) */}
        <button
          type="button"
          onClick={handleQuickLocation}
          disabled={locLoading}
          className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-sm hover:bg-[var(--surface)] transition-colors text-left shrink-0 max-w-[168px]"
          title="Update delivery location"
        >
          {locLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)] shrink-0" />
          ) : (
            <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
          )}
          <div className="min-w-0 leading-tight">
            <span className="block text-[11px] text-[var(--muted)]">Deliver to</span>
            <span className="block text-[12.5px] font-semibold text-[var(--ink)] truncate">
              {activeCity || 'Select location'}
            </span>
          </div>
        </button>

        {/* Prominent Marketplace Search Bar with Live Dropdown (Desktop & Tablet) */}
        <div ref={desktopSearchRef} className="hidden md:block flex-1 max-w-[560px] relative">
          <form
            onSubmit={submitSearch}
            className="flex items-center h-11 bg-[#f4f2ec] border border-[var(--line-strong)] focus-within:border-[var(--ink)] focus-within:bg-white rounded-sm overflow-hidden transition-colors"
          >
            <Search className="w-4 h-4 text-[var(--muted)] ml-3.5 shrink-0" />
            <input
              type="search"
              value={searchTerm}
              onFocus={() => {
                setSearchFocused(true);
                ensureCatalog();
              }}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSearchFocused(true);
                ensureCatalog();
              }}
              placeholder="Search for wool overcoats, organic tees, merino knits, trousers…"
              className="flex-1 min-w-0 bg-transparent px-3 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none"
            />
            <button
              type="submit"
              className="h-full px-5 bg-[#3a4638] hover:bg-[#2d372b] text-white text-[13px] font-medium transition-colors shrink-0"
            >
              Search
            </button>
          </form>

          <AnimatePresence>
            {showDropdown && (
              <SearchDropdown
                query={searchTerm}
                results={searchResults}
                loading={catalogLoading}
                onSelectProduct={handleSelectSuggestion}
                onViewAll={submitSearch}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to={user ? '/account' : '/login'}
            className="hidden sm:inline-flex items-center gap-2 h-10 px-3 text-[13.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface)] rounded-sm transition-colors"
            aria-label="Account"
          >
            <User className="w-[17px] h-[17px]" />
            <div className="hidden lg:block leading-tight text-left">
              <span className="block text-[11px] text-[var(--muted)] font-normal">
                {user ? 'Hello' : 'Account'}
              </span>
              <span className="block text-[13px] font-semibold">
                {user ? user.name.split(' ')[0] : 'Sign in'}
              </span>
            </div>
            <span className="lg:hidden">{user ? user.name.split(' ')[0] : 'Sign in'}</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative h-10 px-3 sm:px-3.5 inline-flex items-center gap-2 bg-[#181715] text-[#f6f4ef] hover:bg-[#3a4638] rounded-sm text-[13px] sm:text-[14px] font-medium transition-colors"
            aria-label={`Open shopping bag (${itemCount} items)`}
          >
            <ShoppingBag className="w-[16px] h-[16px]" />
            <span className="hidden min-[380px]:inline">Bag</span>
            <motion.span
              key={itemCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              className="min-w-[19px] h-[19px] px-1 rounded-full bg-amber-300 text-[#181715] text-[11px] font-bold inline-flex items-center justify-center leading-none"
            >
              {itemCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="md:hidden w-10 h-10 inline-flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] rounded-sm transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Search Bar with Live Dropdown */}
      <div ref={mobileSearchRef} className="md:hidden px-4 pb-2.5 bg-white border-b border-[var(--line)] relative">
        <form
          onSubmit={submitSearch}
          className="flex items-center h-10 bg-[#f4f2ec] border border-[var(--line)] focus-within:border-[var(--ink)] focus-within:bg-white rounded-sm overflow-hidden"
        >
          <Search className="w-4 h-4 text-[var(--muted)] ml-3 shrink-0" />
          <input
            type="search"
            value={searchTerm}
            onFocus={() => {
              setSearchFocused(true);
              ensureCatalog();
            }}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSearchFocused(true);
              ensureCatalog();
            }}
            placeholder="Search coats, tees, knitwear…"
            className="flex-1 min-w-0 bg-transparent px-2.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none"
          />
          <button
            type="submit"
            className="h-full px-3.5 bg-[#3a4638] text-white text-[12.5px] font-medium shrink-0"
          >
            Go
          </button>
        </form>

        <AnimatePresence>
          {showDropdown && (
            <div className="relative">
              <SearchDropdown
                query={searchTerm}
                results={searchResults}
                loading={catalogLoading}
                onSelectProduct={handleSelectSuggestion}
                onViewAll={submitSearch}
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Slide-Over Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-[min(360px,100vw)] h-[100dvh] bg-[var(--bg)] border-l border-[var(--line)] flex flex-col"
            >
              <div className="h-[64px] px-5 border-b border-[var(--line)] flex items-center justify-between shrink-0 bg-white">
                <OrenfoldLogo tone="dark" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 inline-flex items-center justify-center hover:bg-[var(--surface)] rounded-sm"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col">
                {CATEGORY_RIBBON.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-[16px] font-medium border-b border-[var(--line)] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to={user ? '/account' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-[16px] font-medium border-b border-[var(--line)] text-[var(--ink)]"
                >
                  {user ? `My Account (${user.name.split(' ')[0]})` : 'Sign in'}
                </Link>
                {!user && (
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="py-3 text-[16px] font-medium border-b border-[var(--line)] text-[var(--ink)]"
                  >
                    Create account
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleQuickLocation();
                  }}
                  className="py-3.5 text-[15px] font-medium border-b border-[var(--line)] text-[var(--accent)] inline-flex items-center gap-2 text-left"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  {activeCity ? `Deliver to: ${activeCity}` : 'Use my live location'}
                </button>
              </div>
              <div className="px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] border-t border-[var(--line)] text-[13px] text-[var(--muted)] shrink-0 bg-white">
                Free Express Delivery above ₹1,999 · 7-day easy returns.
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
