export default function Logo({ size = 38 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_6px_18px_rgba(99,102,241,0.45)]"
      >
        <defs>
          <linearGradient id="vapor-tile" x1="6" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="0.45" stopColor="#6366f1" />
            <stop offset="1" stopColor="#d946ef" />
          </linearGradient>
          <linearGradient id="vapor-drop" x1="16" y1="9" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f0fdff" />
            <stop offset="1" stopColor="#bfe6ff" />
          </linearGradient>
          <radialGradient id="vapor-gloss" cx="0.35" cy="0.28" r="0.55">
            <stop stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13.5" fill="url(#vapor-tile)" />
        <rect x="2" y="2" width="44" height="44" rx="13.5" fill="url(#vapor-gloss)" opacity="0.5" />
        {/* droplet */}
        <path
          d="M24 8.5c4.9 6.2 10 11.9 10 18.4a10 10 0 1 1-20 0C14 20.4 19.1 14.7 24 8.5Z"
          fill="url(#vapor-drop)"
          fillOpacity="0.96"
        />
        {/* play glyph inside the drop */}
        <path d="M22.4 22.8v9.4c0 1.15 1.27 1.85 2.25 1.23l7.1-4.7a1.45 1.45 0 0 0 0-2.46l-7.1-4.7a1.45 1.45 0 0 0-2.25 1.23Z" fill="#1e1b4b" />
      </svg>
      <span className="font-display text-[1.35rem] font-bold tracking-tight text-slate-50 leading-none">
        Vapor
        <span className="block text-[0.6rem] font-medium tracking-[0.22em] text-cyan-300/80 uppercase mt-1">
          X Video Downloader
        </span>
      </span>
    </span>
  );
}
