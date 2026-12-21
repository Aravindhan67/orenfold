import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgePercent,
  Clock,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { api } from '../api/client.js';
import { formatPrice } from '../utils/currency.js';
import BlurText from '../components/motion/BlurText.jsx';
import MagneticButton from '../components/motion/MagneticButton.jsx';
import PageTransition from '../components/motion/PageTransition.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import QuickSizeModal from '../components/product/QuickSizeModal.jsx';

const QUICK_CATEGORIES = [
  { name: 'Outerwear', priceNote: 'From ₹3,999', image: '/images/prod-wool-overcoat.jpg', to: '/shop?category=Outerwear' },
  { name: 'Tops & Shirts', priceNote: 'From ₹1,299', image: '/images/prod-heavy-tee-bone.jpg', to: '/shop?category=Tops' },
  { name: 'Knitwear', priceNote: 'From ₹2,699', image: '/images/prod-merino-knit.jpg', to: '/shop?category=Knitwear' },
  { name: 'Trousers', priceNote: 'From ₹2,499', image: '/images/prod-pleated-trouser.jpg', to: '/shop?category=Bottoms' },
  { name: 'Dresses', priceNote: 'From ₹3,799', image: '/images/prod-knit-dress.jpg', to: '/shop?category=Dresses' },
  { name: 'Accessories', priceNote: 'From ₹1,199', image: '/images/prod-canvas-tote.jpg', to: '/shop?category=Accessories' },
];

const OFFERS = [
  { icon: BadgePercent, title: 'Extra 10% Prepaid Off', desc: 'Auto-applied on UPI & Card orders' },
  { icon: Truck, title: 'Free Express Shipping', desc: 'All orders above ₹1,999' },
  { icon: CreditCard, title: 'Cash on Delivery', desc: 'Available on every pincode' },
  { icon: RotateCcw, title: '7-Day Easy Exchange', desc: 'Free doorstep size swaps' },
];

function useDealCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  return `${hrs}h : ${mins}m : ${secs}s`;
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickAddState, setQuickAddState] = useState(null);
  const countdown = useDealCountdown();

  useEffect(() => {
    api
      .getProducts({ sort: 'featured' })
      .then((res) => {
        const all = res.products || [];
        const deals = all.filter((p) => p.featured).slice(0, 4);
        const dealIds = new Set(deals.map((p) => p._id));
        const otherProducts = all.filter((p) => !dealIds.has(p._id));
        const distinctBestsellers = [
          ...otherProducts.filter((p) => p.bestseller),
          ...otherProducts.filter((p) => !p.bestseller),
        ].slice(0, 4);

        setFeatured(deals);
        setBestsellers(distinctBestsellers);
      })
      .finally(() => setLoading(false));
  }, []);

  const heroSpotlight = featured[0];

  return (
    <PageTransition>
      {/* HERO CAMPAIGN BANNER */}
      <section className="relative w-full min-h-[clamp(460px,62vh,640px)] flex items-end overflow-hidden bg-[#2b2926]">
        <img
          src="/images/hero-editorial.jpg"
          alt="Orenfold End of Season Sale — tailored outerwear and everyday essentials"
          className="absolute inset-0 w-full h-full object-cover object-[50%_20%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/15"
        />

        <div className="container-page relative z-10 py-10 sm:py-14 lg:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-[580px] text-[#f6f4ef]">
            <BlurText
              text="Premium wool outerwear and heavyweight cotton essentials"
              as="h1"
              className="text-[clamp(1.85rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.02em] mb-4"
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="text-[15px] sm:text-[16px] leading-relaxed text-white/85 max-w-[490px] mb-6"
            >
              Shop everyday staples starting at <strong className="text-white">₹1,299</strong> with free express shipping over ₹1,999, COD, and 7-day exchanges.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="flex flex-col min-[420px]:flex-row flex-wrap items-stretch min-[420px]:items-center gap-3"
            >
              <Link to="/shop" className="w-full min-[420px]:w-auto">
                <MagneticButton
                  as="span"
                  className="w-full min-[420px]:w-auto h-11 px-7 bg-[#f6f4ef] text-[#181715] hover:bg-white rounded-sm text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Shop Sale Now
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </Link>
              <Link
                to="/shop?category=Outerwear"
                className="w-full min-[420px]:w-auto h-11 px-6 border border-white/50 text-white hover:bg-white/12 rounded-sm text-[14.5px] font-medium inline-flex items-center justify-center transition-colors"
              >
                Explore Outerwear
              </Link>
            </motion.div>
          </div>

          {/* Floating Deal Spotlight Card (Desktop) */}
          {heroSpotlight && (
            <Link
              to={`/product/${heroSpotlight.slug}`}
              className="hidden lg:flex items-center gap-4 p-3.5 bg-white/95 backdrop-blur-sm border border-white/40 rounded-sm text-[#181715] hover:bg-white transition-colors w-[310px] shrink-0 shadow-lg"
            >
              <img
                src={heroSpotlight.images?.[0]}
                alt={heroSpotlight.name}
                className="w-16 aspect-[3/4] object-cover object-top rounded-sm bg-[var(--surface)] shrink-0"
              />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-emerald-700">
                  <Star className="w-3 h-3 fill-emerald-700" />
                  {heroSpotlight.rating?.toFixed(1) || '4.8'} · Top Deal
                </span>
                <p className="text-[14px] font-semibold truncate mt-0.5">{heroSpotlight.name}</p>
                <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                  <span className="text-[15px] font-bold">{formatPrice(heroSpotlight.price)}</span>
                  {heroSpotlight.compareAtPrice && (
                    <span className="text-[12px] text-[var(--muted)] line-through">
                      {formatPrice(heroSpotlight.compareAtPrice)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* QUICK CATEGORY STRIP (Flipkart / Myntra style) */}
      <section className="bg-white border-b border-[var(--line)]">
        <div className="container-page py-5 sm:py-6">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={cat.to}
                className="group flex flex-col items-center text-center p-2 rounded-sm hover:bg-[var(--bg)] transition-colors"
              >
                <div className="w-full max-w-[104px] aspect-square rounded-full overflow-hidden bg-[var(--surface)] border border-[var(--line)] mb-2.5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="text-[13px] font-semibold text-[var(--ink)] leading-tight">
                  {cat.name}
                </span>
                <span className="text-[11.5px] font-medium text-emerald-700 mt-0.5">
                  {cat.priceNote}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BANK & SERVICE OFFER CARDS */}
      <section className="container-page pt-6 sm:pt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {OFFERS.map((offer) => {
            const Icon = offer.icon;
            return (
              <div
                key={offer.title}
                className="p-4 bg-white border border-[var(--line)] rounded-sm flex items-center gap-3.5"
              >
                <div className="w-10 h-10 rounded-sm bg-[#3a4638]/10 text-[#3a4638] inline-flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[var(--ink)] truncate">
                    {offer.title}
                  </p>
                  <p className="text-[12px] text-[var(--muted)] truncate">{offer.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TODAY'S TOP DEALS (with live countdown) */}
      <section className="container-page py-10 sm:py-14">
        <div className="p-4 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--line)]">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                Today&apos;s Top Deals
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#8f4f32]/10 text-[#8f4f32] text-[12px] font-bold rounded-sm tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                Ends in {countdown}
              </span>
            </div>
            <Link
              to="/shop"
              className="h-9 px-4 bg-[#3a4638] hover:bg-[#2d372b] text-white text-[13px] font-medium rounded-sm inline-flex items-center justify-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              View All Deals <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-3 animate-pulse">
                  <div className="aspect-[3/4] bg-[var(--surface)] rounded-sm" />
                  <div className="h-4 w-2/3 bg-[var(--surface)] rounded-sm" />
                  <div className="h-3 w-1/3 bg-[var(--surface)] rounded-sm" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {featured.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onQuickAdd={(prod, color) => setQuickAddState({ product: prod, color })}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TWO-COLUMN PROMO BANNERS */}
      <section className="container-page pb-10 sm:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <Link
            to="/shop?category=Outerwear"
            className="group relative aspect-[16/9] overflow-hidden rounded-sm bg-[#2b2926] block"
          >
            <img
              src="/images/prod-canvas-jacket-olive.jpg"
              alt="Waxed canvas and wool outerwear edit"
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent p-6 sm:p-8 flex flex-col justify-end text-white">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-amber-300 mb-1">
                Up to 30% OFF
              </span>
              <h3 className="text-[22px] sm:text-[26px] font-medium leading-tight">
                Tailored Outerwear Edit
              </h3>
              <p className="text-[13.5px] text-white/80 mt-1 mb-3">
                Wool overcoats, linen overshirts & waxed jackets.
              </p>
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold underline underline-offset-4">
                Shop outerwear <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            to="/shop?category=Tops"
            className="group relative aspect-[16/9] overflow-hidden rounded-sm bg-[#2b2926] block"
          >
            <img
              src="/images/prod-heavy-tee-charcoal.jpg"
              alt="Everyday heavyweight cotton tees"
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent p-6 sm:p-8 flex flex-col justify-end text-white">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-amber-300 mb-1">
                Starting ₹1,299
              </span>
              <h3 className="text-[22px] sm:text-[26px] font-medium leading-tight">
                Everyday Heavyweight Basics
              </h3>
              <p className="text-[13.5px] text-white/80 mt-1 mb-3">
                280gsm organic cotton tees & crisp poplin shirts.
              </p>
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold underline underline-offset-4">
                Shop basics <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* BESTSELLERS & CORE STAPLES */}
      <section className="container-page pb-10 sm:pb-14">
        <div className="p-4 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--line)]">
            <div>
              <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                Bestsellers & Customer Favorites
              </h2>
              <p className="text-[13.5px] text-[var(--muted)] mt-0.5">
                Highest-rated pieces kept in steady year-round stock.
              </p>
            </div>
            <Link
              to="/shop?sort=price_asc"
              className="text-[13.5px] font-semibold text-[var(--accent)] inline-flex items-center gap-1 hover:underline self-start sm:self-auto"
            >
              Sort by price <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {bestsellers.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickAdd={(prod, color) => setQuickAddState({ product: prod, color })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* QUALITY ASSURANCE BANNER */}
      <section className="container-page pb-6">
        <div className="p-6 sm:p-8 bg-[#181715] text-[#f6f4ef] rounded-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-amber-300">
              <ShieldCheck className="w-4 h-4" />
              Orenfold Quality Promise
            </p>
            <h2 className="text-[22px] sm:text-[26px] font-medium leading-tight">
              Denser natural cloth, direct-to-wardrobe Indian pricing
            </h2>
            <p className="text-[14px] text-white/75 max-w-[540px]">
              Every garment is cut from 280gsm organic jersey, extra-fine merino wool, or brushed cotton twill — inspected twice before dispatch.
            </p>
          </div>
          <div className="md:text-right">
            <Link
              to="/shop"
              className="h-11 px-7 bg-[#f6f4ef] text-[#181715] hover:bg-white rounded-sm text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              Browse All 41 Styles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <QuickSizeModal
        product={quickAddState?.product}
        initialColor={quickAddState?.color}
        onClose={() => setQuickAddState(null)}
      />
    </PageTransition>
  );
}
