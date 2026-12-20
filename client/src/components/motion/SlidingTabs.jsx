import { motion } from 'framer-motion';

/**
 * SlidingTabs (21st.dev–inspired)
 * Animated layoutId pill indicator for category, gender, and admin filters.
 */
export default function SlidingTabs({
  tabs,
  activeTab,
  onChange,
  layoutId = 'orenfold-sliding-tab',
  className = '',
  variant = 'pill',
}) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 ${className}`}
    >
      {tabs.map((tab) => {
        const value = typeof tab === 'string' ? tab : tab.value;
        const label = typeof tab === 'string' ? tab : tab.label;
        const isActive = activeTab === value;

        return (
          <button
            key={value}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(value)}
            className={`relative px-3.5 sm:px-4 py-2 text-[13px] sm:text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
              variant === 'underline'
                ? isActive
                  ? 'text-[var(--ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
                : isActive
                ? 'text-[var(--accent-ink)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isActive && variant === 'pill' && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 bg-[var(--ink)] rounded-sm"
              />
            )}
            {isActive && variant === 'underline' && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute left-4 right-4 bottom-0 h-[1.5px] bg-[var(--ink)]"
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
