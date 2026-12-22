import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/currency.js';

export default function QuickSizeModal({ product, initialColor, onClose }) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[1] || product?.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(
    initialColor || product?.colors?.[0]?.name || 'Standard'
  );

  if (!product) return null;

  const activeVariant =
    product.colors?.find((c) => c.name === selectedColor) || product.colors?.[0];

  function handleConfirm() {
    addItem(product, { size: selectedSize, color: selectedColor, quantity: 1 });
    onClose();
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[460px] max-h-[90svh] overflow-y-auto bg-[var(--bg)] border border-[var(--line)] rounded-sm p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Select size for ${product.name}`}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center hover:bg-[var(--surface)] rounded-sm"
            aria-label="Close quick add"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex gap-4 mb-5 pr-8">
            <img
              src={activeVariant?.image || product.images?.[0]}
              alt={product.name}
              style={activeVariant?.filter ? { filter: activeVariant.filter } : undefined}
              className="w-16 aspect-[3/4] object-cover bg-[var(--surface)] rounded-sm transition-all duration-300"
            />
            <div>
              <h3 className="text-[16px] font-semibold text-[var(--ink)]">{product.name}</h3>
              <p className="text-[15px] font-medium text-[var(--ink)] mt-0.5 tabular-nums">{formatPrice(product.price)}</p>
              <p className="text-[13px] text-[var(--muted)] mt-1">{product.fit}</p>
            </div>
          </div>

          {product.colors?.length > 0 && (
            <div className="mb-5">
              <p className="text-[13px] font-medium text-[var(--ink)] mb-2">
                Color: <span className="text-[var(--muted)] font-normal">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`h-9 px-3 rounded-sm border text-[13px] inline-flex items-center gap-2 transition-colors ${
                      selectedColor === c.name
                        ? 'border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)]'
                        : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <p className="text-[13px] font-medium text-[var(--ink)] mb-2">Select size</p>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`h-10 rounded-sm border text-[14px] font-medium transition-colors ${
                    selectedSize === size
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full h-11 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-[14px] font-medium rounded-sm transition-colors"
          >
            Add to bag — {formatPrice(product.price)}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
