import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/currency.js';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    shippingFee,
    total,
    remainingForFreeShipping,
    progressPct,
  } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:max-w-[440px] h-[100dvh] bg-[var(--bg)] border-l border-[var(--line)] flex flex-col"
            aria-label="Shopping bag"
          >
            {/* Header */}
            <div className="h-[64px] sm:h-[70px] px-4 sm:px-6 border-b border-[var(--line)] flex items-center justify-between shrink-0">
              <h2 className="text-[16px] font-semibold text-[var(--ink)] flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                Shopping bag
                <span className="text-[var(--muted)] font-normal">
                  ({items.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </h2>
              <button
                type="button"
                onClick={closeCart}
                className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:bg-[var(--surface)] transition-colors"
                aria-label="Close shopping bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[var(--surface)] border-b border-[var(--line)] shrink-0">
                <p className="text-[13px] text-[var(--ink)] mb-2">
                  {remainingForFreeShipping > 0
                    ? `Add ${formatPrice(remainingForFreeShipping)} more for free shipping (orders ${formatPrice(FREE_SHIPPING_THRESHOLD)}+).`
                    : 'Your order qualifies for free standard shipping.'}
                </p>
                <div className="h-1.5 w-full bg-[var(--surface-strong)] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full bg-[var(--accent)]"
                  />
                </div>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-8 h-8 text-[var(--muted)] mb-3 stroke-[1.5]" />
                  <p className="text-[16px] font-medium text-[var(--ink)] mb-1">
                    Your bag is empty
                  </p>
                  <p className="text-[14px] text-[var(--muted)] mb-6 max-w-[260px]">
                    Browse heavyweight tees, knitwear, and tailored outerwear to start your order.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="h-11 px-6 inline-flex items-center justify-center bg-[var(--ink)] text-[var(--bg)] text-[14px] font-medium rounded-sm hover:bg-[var(--accent)] transition-colors"
                  >
                    Browse catalog
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--line)]">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const key = `${item.productId}::${item.size}::${item.color}`;
                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 24 }}
                          transition={{ duration: 0.2 }}
                          className="py-4 flex gap-4"
                        >
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="w-20 aspect-[3/4] bg-[var(--surface)] overflow-hidden shrink-0"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  to={`/product/${item.slug}`}
                                  onClick={closeCart}
                                  className="text-[14px] font-medium text-[var(--ink)] leading-snug hover:underline line-clamp-2"
                                >
                                  {item.name}
                                </Link>
                                <span className="text-[14px] font-medium text-[var(--ink)] shrink-0 tabular-nums">
                                  {formatPrice(item.price * item.quantity)}
                                </span>
                              </div>
                              <p className="text-[13px] text-[var(--muted)] mt-1">
                                {item.color} · Size {item.size}
                              </p>
                            </div>

                            <div className="flex items-center justify-between mt-3">
                              <div className="inline-flex items-center border border-[var(--line-strong)] rounded-sm">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.productId, item.size, item.color, -1)
                                  }
                                  className="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--surface)] transition-colors"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center text-[13px] font-medium tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.productId, item.size, item.color, 1)
                                  }
                                  className="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--surface)] transition-colors"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeItem(item.productId, item.size, item.color)}
                                className="inline-flex items-center gap-1 text-[13px] text-[var(--muted)] hover:text-[var(--clay)] transition-colors"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer Totals + Checkout CTA */}
            {items.length > 0 && (
              <div className="px-4 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-[var(--line)] bg-[var(--bg)] space-y-4 shrink-0">
                <div className="space-y-2 text-[14px]">
                  <div className="flex justify-between text-[var(--muted)]">
                    <span>Subtotal</span>
                    <span className="text-[var(--ink)] tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--muted)]">
                    <span>Shipping</span>
                    <span className="text-[var(--ink)] tabular-nums">
                      {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[15px] font-semibold text-[var(--ink)] pt-2 border-t border-[var(--line)]">
                    <span>Estimated total</span>
                    <span className="tabular-nums">{formatPrice(total)}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="w-full h-12 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-[15px] font-medium rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Proceed to checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
