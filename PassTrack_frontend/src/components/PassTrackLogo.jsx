import { useId } from 'react';

export default function PassTrackLogo({ className = 'w-8 h-8', showWordmark = false, dark = false }) {
  const uid = useId();
  const bgId = `pt-bg-${uid}`;
  const accentId = `pt-accent-${uid}`;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${className} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id={accentId} x1="20" y1="22" x2="48" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill={`url(#${bgId})`} />
        <rect
          x="4.75"
          y="4.75"
          width="54.5"
          height="54.5"
          rx="13.25"
          stroke="#38BDF8"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M20 17h14c6.627 0 11 4.03 11 10s-4.373 10-11 10h-7v10h-7V17zm7 14h6.8c2.65 0 4.4-1.5 4.4-4s-1.75-4-4.4-4H27v8z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <path
          d="M31.5 41.5L36.5 46.5L47.5 34.5"
          stroke={`url(#${accentId})`}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className={`font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
          Pass<span className="text-sky-500">Track</span>
        </span>
      )}
    </span>
  );
}
