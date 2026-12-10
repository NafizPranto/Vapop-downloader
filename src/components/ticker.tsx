import { Sparkle } from "lucide-react";

const HOSTS = [
  "x.com",
  "twitter.com",
  "mobile.twitter.com",
  "m.twitter.com",
  "fixupx.com",
  "fxtwitter.com",
  "vxtwitter.com",
  "x.com/…/status/…/video/1",
];

export default function Ticker() {
  const row = [...HOSTS, ...HOSTS];
  return (
    <div
      className="marquee relative z-10 overflow-hidden border-y border-white/[0.06] bg-white/[0.02] py-3 backdrop-blur-sm"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-abyss to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-abyss to-transparent" />
      <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap">
        {row.map((host, i) => (
          <span
            key={`${host}-${i}`}
            className="inline-flex items-center gap-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-slate-500"
          >
            <span className="font-display text-slate-400">{host}</span>
            <Sparkle size={11} className="text-cyan-400/60" />
          </span>
        ))}
      </div>
    </div>
  );
}
