/**
 * OrenfoldLogo
 * Bespoke geometric "Folded O" monogram inspired by a tailored garment seam/lapel,
 * paired with a clean tracked wordmark. Scales sharply at any size.
 */
export function OrenfoldMark({ className = 'w-8 h-8', tone = 'dark' }) {
  const isLight = tone === 'light';
  const tileBg = isLight ? '#F6F4EF' : '#181715';
  const primary = isLight ? '#181715' : '#F6F4EF';
  const fold = isLight ? '#3A4638' : '#9EA998';
  const accent = isLight ? '#8F4F32' : '#D9B96E';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="10" fill={tileBg} />
      <path
        d="M32 13C21.5066 13 13 21.5066 13 32C13 42.4934 21.5066 51 32 51C42.4934 51 51 42.4934 51 32"
        stroke={primary}
        strokeWidth="4.2"
        strokeLinecap="square"
      />
      <path
        d="M51 32C51 21.5066 42.4934 13 32 13"
        stroke={fold}
        strokeWidth="4.2"
        strokeLinecap="square"
      />
      <path
        d="M23.5 40.5L40.5 23.5"
        stroke={primary}
        strokeWidth="3.2"
        strokeLinecap="square"
      />
      <circle cx="32" cy="32" r="2.7" fill={accent} />
    </svg>
  );
}

export default function OrenfoldLogo({
  tone = 'dark',
  size = 'md',
  subtext = '',
  hideSubtextOnMobile = false,
  className = '',
}) {
  const isLight = tone === 'light';

  const markSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const wordSizes = {
    sm: 'text-[16px] tracking-[0.14em]',
    md: 'text-[18px] tracking-[0.16em]',
    lg: 'text-[22px] tracking-[0.18em]',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <OrenfoldMark className={markSizes[size] || markSizes.md} tone={tone} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-semibold uppercase ${wordSizes[size] || wordSizes.md} ${
            isLight ? 'text-[#F6F4EF]' : 'text-[#181715]'
          }`}
        >
          ORENFOLD
        </span>
        {subtext && (
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.16em] mt-1 ${
              hideSubtextOnMobile ? 'hidden sm:block' : ''
            } ${isLight ? 'text-white/55' : 'text-[var(--muted)]'}`}
          >
            {subtext}
          </span>
        )}
      </span>
    </span>
  );
}
