import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Star, Truck } from 'lucide-react';
import { formatPrice } from '../../utils/currency.js';
import SpotlightCard from '../motion/SpotlightCard.jsx';

const WISHLIST_KEY = 'orenfold_wishlist_v1';

function readWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function ProductCard({ product, onQuickAdd }) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [wishlisted, setWishlisted] = useState(() => readWishlist().includes(product._id));

  const activeColor = product.colors?.[selectedColorIdx] || product.colors?.[0];
  const displayImage = activeColor?.image || product.images?.[0];

  const hasDiscount =
    product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(product.compareAtPrice) - Number(product.price)) /
          Number(product.compareAtPrice)) *
          100
      )
    : 0;
  const rating = product.rating ?? 4.7;
  const reviewCount = product.reviewCount ?? 128;

  function toggleWishlist(e) {
    e.preventDefault();
    const list = readWishlist();
    const next = list.includes(product._id)
      ? list.filter((id) => id !== product._id)
      : [...list, product._id];
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    setWishlisted(!wishlisted);
  }

  return (
    <SpotlightCard className="group flex flex-col bg-white border border-[var(--line)] hover:border-[var(--line-strong)] hover:shadow-[0_10px_30px_rgba(24,23,21,0.07)] transition-all duration-300 hover:-translate-y-0.5 rounded-sm overflow-hidden">
      <div className="relative aspect-[3/4] w-full bg-[var(--surface)] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={product.name}
            loading="lazy"
            style={activeColor?.filter ? { filter: activeColor.filter } : undefined}
            className="w-full h-full object-cover object-top transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left merchandising badge */}
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#181715]/90 text-[#f6f4ef] text-[11px] font-semibold tracking-[0.02em] rounded-sm">
            {product.badge}
          </span>
        )}

        {/* Top-right wishlist heart */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-[var(--line)] inline-flex items-center justify-center hover:scale-105 transition-transform shadow-xs"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              wishlisted ? 'fill-[#8f4f32] text-[#8f4f32]' : 'text-[#181715]'
            }`}
          />
        </button>

        {/* Rating Pill (Myntra/Flipkart style) */}
        <div className="absolute bottom-12 lg:bottom-3 left-2.5 px-2 py-0.5 bg-white/95 backdrop-blur-xs border border-[var(--line)] rounded-sm inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#181715] lg:group-hover:opacity-0 transition-opacity">
          <span>{rating.toFixed(1)}</span>
          <Star className="w-3 h-3 fill-emerald-700 text-emerald-700" />
          <span className="text-[var(--muted)] font-normal border-l border-[var(--line)] pl-1">
            {reviewCount}
          </span>
        </div>

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onQuickAdd?.(product, activeColor?.name);
          }}
          className="absolute bottom-2.5 left-2.5 right-2.5 h-9 bg-white/95 text-[var(--ink)] hover:bg-[#3a4638] hover:text-white border border-[var(--line-strong)] text-[12.5px] font-semibold rounded-sm inline-flex items-center justify-center gap-1.5 opacity-100 lg:opacity-0 lg:translate-y-1.5 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-250"
        >
          <Plus className="w-3.5 h-3.5" />
          Quick Add
        </button>
      </div>

      {/* Rich Marketplace Product Info */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[var(--muted)]">
            Orenfold · {product.category}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="block text-[14px] font-medium text-[var(--ink)] leading-snug hover:text-[var(--accent)] line-clamp-1 transition-colors"
          >
            {product.name}
          </Link>

          {/* Price + MRP + % OFF */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5 tabular-nums">
            <span className="text-[15.5px] sm:text-[16px] font-bold text-[var(--ink)]">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[12.5px] text-[var(--muted)] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
                <span className="text-[12px] font-semibold text-emerald-700">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <p className="inline-flex items-center gap-1 text-[11.5px] text-[var(--muted)] pt-0.5">
            <Truck className="w-3 h-3 text-emerald-700 shrink-0" />
            {Number(product.price) >= 1999 ? 'Free Express Delivery' : 'Delivery ₹99 · COD'}
          </p>
        </div>

        {/* Swatch selector changes active studio garment photo */}
        {product.colors?.length > 1 && (
          <div className="flex items-center gap-2 pt-1.5 border-t border-[var(--line)]/70" role="group" aria-label="Color options">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
                className={`w-5 h-5 sm:w-4 sm:h-4 rounded-full border transition-all ${
                  idx === selectedColorIdx
                    ? 'border-[var(--ink)] scale-110 ring-1 ring-[var(--ink)] ring-offset-2 ring-offset-white'
                    : 'border-[var(--line-strong)] hover:scale-110'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
            <span className="text-[11.5px] text-[var(--muted)] truncate ml-auto">
              {activeColor?.name}
            </span>
          </div>
        )}
      </div>
    </SpotlightCard>
  );
}
