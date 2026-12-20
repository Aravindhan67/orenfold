import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * MarqueeStrip (React Bits–inspired)
 * Smooth continuous horizontal ticker with an accessible pause/resume toggle.
 */
export default function MarqueeStrip({ items }) {
  const [paused, setPaused] = useState(false);
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="border-y border-[var(--line)] bg-[var(--surface)] overflow-hidden relative">
      <div className="flex items-center">
        <div className="flex-1 overflow-hidden py-3.5">
          <div className={`animate-marquee ${paused ? 'is-paused' : ''}`}>
            {repeated.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center text-[13px] font-medium text-[var(--ink)] pr-10 whitespace-nowrap"
              >
                <span className="w-1 h-1 rounded-full bg-[var(--clay)] mr-10" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume ticker' : 'Pause ticker'}
          className="px-4 py-3.5 border-l border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)] transition-colors shrink-0"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
