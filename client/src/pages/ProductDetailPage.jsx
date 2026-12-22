import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgePercent,
  Check,
  CreditCard,
  MapPin,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/currency.js';
import PageTransition from '../components/motion/PageTransition.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import QuickSizeModal from '../components/product/QuickSizeModal.jsx';

const SIZE_GUIDE_ROWS = [
  { size: 'XS', chest: '86–91', waist: '71–76', hip: '88–93' },
  { size: 'S', chest: '92–97', waist: '77–82', hip: '94–99' },
  { size: 'M', chest: '98–103', waist: '83–88', hip: '100–105' },
  { size: 'L', chest: '104–109', waist: '89–94', hip: '106–111' },
  { size: 'XL', chest: '110–116', waist: '95–101', hip: '112–118' },
];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { liveLocation } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [quickAddState, setQuickAddState] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setLoading(true);
    setError('');

    api
      .getProduct(slug)
      .then(async (res) => {
        const prod = res.product;
        setProduct(prod);
        setSelectedColor(prod.colors?.[0]?.name || 'Standard');
        setSelectedSize(prod.sizes?.[1] || prod.sizes?.[0] || 'M');
        setActiveImage(prod.colors?.[0]?.image || prod.images?.[0] || '');

        const rel = await api.getProducts({ category: prod.category });
        setRelated(rel.products.filter((p) => p._id !== prod._id).slice(0, 4));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  function handleColorSelect(color) {
    setSelectedColor(color.name);
    if (color.image) setActiveImage(color.image);
  }

  function handleAddToBag() {
    if (!product) return;
    const added = addItem(product, { size: selectedSize, color: selectedColor, quantity: 1 });
    if (added) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1600);
    }
  }

  function handleBuyNow() {
    if (!product) return;
    const added = addItem(product, { size: selectedSize, color: selectedColor, quantity: 1 });
    if (added) navigate('/checkout');
  }

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-6 aspect-[3/4] bg-[var(--surface)] rounded-sm" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-8 w-3/4 bg-[var(--surface)] rounded-sm" />
            <div className="h-6 w-1/4 bg-[var(--surface)] rounded-sm" />
            <div className="h-28 w-full bg-[var(--surface)] rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-medium mb-3">Garment not found</h1>
        <p className="text-[var(--muted)] mb-6">{error || 'This item may have been archived.'}</p>
        <Link
          to="/shop"
          className="h-11 px-6 bg-[var(--ink)] text-[var(--bg)] rounded-sm inline-flex items-center text-[14px] font-medium"
        >
          Return to catalog
        </Link>
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set([
      ...(product.images || []),
      ...(product.colors || []).map((c) => c.image).filter(Boolean),
    ])
  );

  const hasDiscount =
    product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(product.compareAtPrice) - Number(product.price)) /
          Number(product.compareAtPrice)) *
          100
      )
    : 0;
  const savings = hasDiscount ? Number(product.compareAtPrice) - Number(product.price) : 0;

  const activeColorObj = product?.colors?.find((c) => c.name === selectedColor) || product?.colors?.[0];

  return (
    <PageTransition className="container-page py-6 sm:py-10">
      <div className="mb-6 flex items-center gap-2 text-[13px] text-[var(--muted)]">
        <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-[var(--ink)]">
          <ArrowLeft className="w-3.5 h-3.5" />
          Catalog
        </Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[var(--ink)]">
          {product.category}
        </Link>
      </div>

      <div className="bg-white border border-[var(--line)] rounded-sm p-4 sm:p-7 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
          {galleryImages.length > 1 && (
            <div className="flex sm:flex-col gap-2.5 sm:gap-3 sm:w-20 shrink-0 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {galleryImages.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-16 sm:w-full shrink-0 aspect-[3/4] bg-[var(--surface)] overflow-hidden rounded-sm border-2 transition-colors ${
                    activeImage === img
                      ? 'border-[#3a4638]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-[var(--surface)] overflow-hidden rounded-sm relative">
            <AnimatePresence mode="wait">
              <motion.img
                key={`${activeImage}-${activeColorObj?.name || ''}`}
                src={activeImage}
                alt={product.name}
                style={activeColorObj?.filter ? { filter: activeColorObj.filter } : undefined}
                initial={{ opacity: 0.35, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.28 }}
                className="w-full h-full object-cover object-top"
              />
            </AnimatePresence>
            {product.badge && (
              <span className="absolute top-4 left-4 px-2.5 py-1 bg-[#181715]/90 text-white rounded-sm text-[11.5px] font-semibold">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Rich Purchase Box */}
        <div className="lg:col-span-6 space-y-5">
          <div className="pb-4 border-b border-[var(--line)] space-y-2.5">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)]">
              Orenfold · {product.category} · {product.gender}
            </p>
            <h1 className="text-[clamp(1.6rem,2.8vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
              {product.name}
            </h1>

            {/* Rating pill */}
            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-700 text-white font-semibold rounded-sm">
                {(product.rating ?? 4.7).toFixed(1)}
                <Star className="w-3 h-3 fill-white" />
              </span>
              <span className="text-[var(--muted)]">
                {product.reviewCount ?? 128} verified ratings
              </span>
              <span className="text-emerald-700 font-medium ml-auto">
                {product.stock > 5 ? 'In stock' : `Only ${product.stock} left!`}
              </span>
            </div>

            {/* Price + MRP + % OFF */}
            <div className="pt-2 space-y-1">
              <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                <span className="text-[28px] font-bold text-[var(--ink)] leading-none">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-[16px] text-[var(--muted)] line-through">
                      MRP {formatPrice(product.compareAtPrice)}
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-700/10 text-emerald-800 text-[12.5px] font-bold rounded-sm">
                      {discountPct}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="text-[12.5px] text-[var(--muted)]">
                Inclusive of all taxes{hasDiscount ? ` · You save ${formatPrice(savings)}` : ''}
              </p>
            </div>
          </div>

          {/* Available Offers Box */}
          <div className="p-4 bg-[#f8f7f3] border border-[var(--line)] rounded-sm space-y-2 text-[13px]">
            <p className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
              <BadgePercent className="w-4 h-4 text-emerald-700" />
              Available Offers
            </p>
            <ul className="space-y-1.5 text-[var(--ink)]/90">
              <li className="flex items-start gap-2">
                <span className="text-emerald-700 font-bold">•</span>
                <span><strong>Prepaid Bonus:</strong> Extra 10% instant discount on UPI & Card orders.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-700 font-bold">•</span>
                <span><strong>Free Express Delivery</strong> on orders above ₹1,999.</span>
              </li>
            </ul>
          </div>

          {/* Color Swatches */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-[13px] font-semibold text-[var(--ink)] mb-2">
                Select Color: <span className="font-normal text-[var(--muted)]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={`h-10 px-3.5 rounded-sm border text-[13px] inline-flex items-center gap-2 transition-colors ${
                      selectedColor === color.name
                        ? 'border-[#181715] bg-[var(--surface)] text-[var(--ink)] font-semibold'
                        : 'border-[var(--line-strong)] bg-white text-[var(--muted)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[13px] font-semibold text-[var(--ink)]">
                Select Size: <span className="font-normal text-[var(--muted)]">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[13px] text-[var(--accent)] font-medium hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Chart
              </button>
            </div>
            <div className="grid grid-cols-4 min-[420px]:grid-cols-5 sm:grid-cols-6 gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`h-11 rounded-sm border text-[14px] font-medium transition-colors ${
                    selectedSize === sz
                      ? 'bg-[#181715] text-white border-[#181715]'
                      : 'border-[var(--line-strong)] bg-white text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Marketplace Action Buttons (Add to Bag + Buy Now) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleAddToBag}
              className="h-12 bg-[#3a4638] hover:bg-[#2d372b] text-white text-[14.5px] font-semibold rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" /> Add to Bag
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="h-12 bg-[#181715] hover:bg-[#2f2e2b] text-white text-[14.5px] font-semibold rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              Buy Now
            </button>
          </div>

          {/* Live Delivery ETA Strip */}
          <div className="p-3.5 border border-[var(--line)] rounded-sm flex items-start gap-3 text-[13px]">
            <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[var(--ink)]">
                {liveLocation?.city
                  ? `Delivering to ${liveLocation.city}${liveLocation.postalCode ? ` – ${liveLocation.postalCode}` : ''}`
                  : 'Fast Express Dispatch across India'}
              </p>
              <p className="text-[var(--muted)] mt-0.5">
                Estimated delivery in 3–5 business days · {Number(product.price) >= 1999 ? 'Free Delivery' : '₹99 Shipping'}
              </p>
            </div>
          </div>

          {/* Trust Icons Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-center text-[11.5px] text-[var(--muted)]">
            <div className="p-2.5 bg-[var(--bg)] border border-[var(--line)] rounded-sm space-y-1">
              <RotateCcw className="w-4 h-4 mx-auto text-[var(--accent)]" />
              <p className="font-medium text-[var(--ink)]">7-Day Exchange</p>
            </div>
            <div className="p-2.5 bg-[var(--bg)] border border-[var(--line)] rounded-sm space-y-1">
              <CreditCard className="w-4 h-4 mx-auto text-[var(--accent)]" />
              <p className="font-medium text-[var(--ink)]">COD Available</p>
            </div>
            <div className="p-2.5 bg-[var(--bg)] border border-[var(--line)] rounded-sm space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-[var(--accent)]" />
              <p className="font-medium text-[var(--ink)]">Genuine Fabric</p>
            </div>
            <div className="p-2.5 bg-[var(--bg)] border border-[var(--line)] rounded-sm space-y-1">
              <Truck className="w-4 h-4 mx-auto text-[var(--accent)]" />
              <p className="font-medium text-[var(--ink)]">Tracked Ship</p>
            </div>
          </div>

          {/* Description & Specs */}
          <div className="pt-4 border-t border-[var(--line)] space-y-4">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink)] mb-1.5">
                Product Description
              </h2>
              <p className="text-[14px] leading-relaxed text-[var(--muted)]">
                {product.description}
              </p>
            </div>

            <dl className="border-t border-[var(--line)] divide-y divide-[var(--line)] text-[13.5px]">
              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6">
                <dt className="text-[var(--muted)] shrink-0">Fabric</dt>
                <dd className="text-[var(--ink)] sm:text-right font-medium">{product.fabric}</dd>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6">
                <dt className="text-[var(--muted)] shrink-0">Fit</dt>
                <dd className="text-[var(--ink)] sm:text-right font-medium">{product.fit}</dd>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6">
                <dt className="text-[var(--muted)] shrink-0">Care</dt>
                <dd className="text-[var(--ink)] sm:text-right font-medium">{product.care}</dd>
              </div>
              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6">
                <dt className="text-[var(--muted)] shrink-0">Origin</dt>
                <dd className="text-[var(--ink)] sm:text-right font-medium">{product.origin}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-10 sm:mt-14 p-4 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
          <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.015em] text-[var(--ink)] mb-6">
            Similar Products You May Like
          </h2>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {related.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                onQuickAdd={(prod, color) => setQuickAddState({ product: prod, color })}
              />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-[520px] max-h-[90svh] overflow-y-auto bg-white border border-[var(--line)] rounded-sm p-4 sm:p-6"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[17px] sm:text-[18px] font-semibold">Garment Size Chart (cm)</h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--surface)] rounded-sm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[14px] text-[var(--muted)] mb-5">
                All Orenfold styles follow relaxed modern proportions. If between sizes, choose the smaller size for a sharper shoulder line.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[320px] text-[14px] border-t border-[var(--line)]">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-left text-[var(--muted)]">
                      <th className="py-2.5 pr-3 font-medium">Size</th>
                      <th className="py-2.5 px-2 font-medium">Chest</th>
                      <th className="py-2.5 px-2 font-medium">Waist</th>
                      <th className="py-2.5 pl-2 font-medium">Hip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {SIZE_GUIDE_ROWS.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2.5 pr-3 font-medium">{row.size}</td>
                        <td className="py-2.5 px-2 tabular-nums">{row.chest}</td>
                        <td className="py-2.5 px-2 tabular-nums">{row.waist}</td>
                        <td className="py-2.5 pl-2 tabular-nums">{row.hip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <QuickSizeModal
        product={quickAddState?.product}
        initialColor={quickAddState?.color}
        onClose={() => setQuickAddState(null)}
      />
    </PageTransition>
  );
}
