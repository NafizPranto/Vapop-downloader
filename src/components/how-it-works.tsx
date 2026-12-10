"use client";

import { Link2, ScanSearch, Download, Check, Loader2 } from "lucide-react";
import TiltCard from "./tilt-card";

const STEPS = [
  {
    step: "01",
    title: "Paste the post link",
    description:
      "Copy any public x.com or twitter.com status URL — mobile, desktop or an fx/vx mirror all work.",
    icon: Link2,
    accent: "from-cyan-400/25 to-cyan-400/5 text-cyan-300 border-cyan-300/25",
    mock: (
      <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2.5">
        <Link2 size={12} className="shrink-0 text-cyan-300/80" />
        <p className="truncate font-mono text-[10px] text-slate-400">
          https://x.com/historyinmemes/status/<span className="text-cyan-300">1790637656616943991</span>
        </p>
        <span className="ml-auto h-3.5 w-px animate-caret bg-cyan-300" aria-hidden="true" />
      </div>
    ),
  },
  {
    step: "02",
    title: "We analyze the post",
    description:
      "Vapor queries X's public syndication surface — the same one that powers embedded tweets — and lists every MP4 X generated.",
    icon: ScanSearch,
    accent: "from-indigo-400/25 to-indigo-400/5 text-indigo-300 border-indigo-300/25",
    mock: (
      <div className="mt-5 space-y-1.5">
        {[
          { label: "720p · 2.18 Mbps", w: "82%" },
          { label: "360p · 0.83 Mbps", w: "54%" },
          { label: "270p · 0.29 Mbps", w: "34%" },
        ].map((row, i) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="w-28 shrink-0 font-mono text-[9.5px] text-slate-500">{row.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-400/80 to-cyan-400/80 transition-all duration-700"
                style={{ width: row.w, transitionDelay: `${i * 120}ms` }}
              />
            </div>
            <Check size={10} className="shrink-0 text-emerald-400/90" />
          </div>
        ))}
      </div>
    ),
  },
  {
    step: "03",
    title: "Save in one tap",
    description:
      "Pick a quality — the original bytes stream straight to your device. No re-encoding, no watermark, no account.",
    icon: Download,
    accent: "from-fuchsia-400/25 to-fuchsia-400/5 text-fuchsia-300 border-fuchsia-300/25",
    mock: (
      <div className="mt-5">
        <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-500">
          <span>vapor-x-…-720p.mp4</span>
          <span className="text-fuchsia-300">100%</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400" />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[9.5px] font-semibold text-emerald-300">
          <Check size={10} /> Saved to downloads
        </p>
      </div>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="aurora aurora-indigo left-[-18%] top-[20%] h-[28rem] w-[32rem] opacity-25" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.3em] text-cyan-300/85">
            Three taps, thirty seconds
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            <span className="text-sheen">How Vapor</span>{" "}
            <span className="text-gradient">works</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            No extensions, no accounts, no twenty-step funnels. If the post is public and has a
            video, it&rsquo;s yours to save.
          </p>
        </div>

        {/* steps */}
        <div className="relative mt-14 grid gap-5 md:grid-cols-3 md:gap-6">
          {/* connector line (desktop) */}
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-[3.4rem] hidden h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent md:block"
          />
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <TiltCard key={step.step} maxTilt={7}>
                <div className="glass group relative h-full overflow-hidden p-6 transition-colors duration-500 hover:border-cyan-300/20">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -top-5 font-display text-[6.5rem] font-bold leading-none text-white/[0.035] transition-colors duration-500 group-hover:text-white/[0.07]"
                  >
                    {step.step}
                  </span>
                  <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border bg-gradient-to-br ${step.accent}`}>
                    <Icon size={24} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-slate-100">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                    {step.description}
                  </p>
                  {step.mock}
                </div>
              </TiltCard>
            );
          })}
        </div>

        <p className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-2 text-center text-[11.5px] text-slate-600">
          <Loader2 size={12} className="shrink-0 animate-[spin_3s_linear_infinite] opacity-60" />
          Typical time from paste to playback: under two seconds.
        </p>
      </div>
    </section>
  );
}
