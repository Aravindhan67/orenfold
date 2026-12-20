import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, UserPlus, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/currency.js';

export default function AuthRequiredModal() {
  const { authPromptProduct, closeAuthPrompt } = useCart();
  const location = useLocation();
  const nextParam = encodeURIComponent(location.pathname + location.search);

  return (
    <AnimatePresence>
      {authPromptProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthPrompt}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[440px] bg-[var(--bg)] border border-[var(--line)] rounded-sm p-6 sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-label="Sign in required to shop"
          >
            <button
              type="button"
              onClick={closeAuthPrompt}
              className="absolute top-4 right-4 w-8 h-8 inline-flex items-center justify-center rounded-sm hover:bg-[var(--surface)]"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-sm bg-[var(--surface)] border border-[var(--line)] inline-flex items-center justify-center mb-4">
              <ShoppingBag className="w-4 h-4 text-[var(--accent)]" />
            </div>

            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Sign in or create an account to shop
            </h2>
            <p className="text-[14px] text-[var(--muted)] mt-1.5 mb-5">
              To add garments to your bag, save your delivery location, and place orders, please sign in first.
            </p>

            {authPromptProduct.name && (
              <div className="flex items-center gap-3 p-3 bg-[var(--surface)]/75 border border-[var(--line)] rounded-sm mb-6">
                {authPromptProduct.image && (
                  <img
                    src={authPromptProduct.image}
                    alt={authPromptProduct.name}
                    className="w-12 aspect-[3/4] object-cover rounded-sm bg-[var(--surface)] shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[var(--ink)] truncate">
                    {authPromptProduct.name}
                  </p>
                  <p className="text-[13px] text-[var(--muted)] tabular-nums mt-0.5">
                    {formatPrice(authPromptProduct.price)}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <Link
                to={`/signup?next=${nextParam}`}
                onClick={closeAuthPrompt}
                className="w-full h-11 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-sm text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Create account
              </Link>
              <Link
                to={`/login?next=${nextParam}`}
                onClick={closeAuthPrompt}
                className="w-full h-11 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] text-[var(--ink)] rounded-sm text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                Sign in to existing account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
