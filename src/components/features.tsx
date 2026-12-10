"use client";

import {
  Zap,
  ShieldCheck,
  ListVideo,
  MonitorSmartphone,
  Code2,
  Link,
  Check,
} from "lucide-react";
import TiltCard from "./tilt-card";

const FEATS = [
  {
    icon: Zap,
    title: "Blazing-fast resolution",
    body: "Parallel probes hit the syndication surface and HEAD-check every variant concurrently, so quality tables render before your finger leaves the keyboard.",
    accent: "border-amber-300/25 bg-amber-400/10 text-amber-300",
    mock: (
      <div className="mt-5 flex h-16 items-end gap-1.5" aria-hidden="true">
        {[35, 55, 40, 72, 58, 92, 80, 100].map((h, i) => (
          <div
            key={i}
            className="eq-bar w-full rounded-t-sm bg-gradient-to-t from-amber-400/70 via-orange-400/60 to-yellow-300/70"
            style={{ height: `${h}%`, animationDelay: `${i * 0.13}s` }}
          />
        ))}
      </div>
    ),
    span: "md:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "Private by architecture",
    body: "No accounts, no cookies, no IP logging. The ledger stores only anonymous quality labels — nothing personal ever touches the disk.",
    accent: "border-emerald-300/25 bg-emerald-400/10 text-emerald-300",
    mock: (
      <ul className="mt-5 grid gap-1.5 text-[10.5px] text-emerald-100/70">
        {["Zero tracking pixels", "No download profiles", "No cookies, period"].map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <Check size={11} className="text-emerald-400" /> {t}
          </li>
        ))}
      </ul>
    ),
    span: "",
  },
  {
    icon: ListVideo,
    title: "Every quality, original bytes",
    body: "From 270p to 1080p+, exactly what X generated for the post. Zero re-encoding, zero compression loss.",
    accent: "border-indigo-300/25 bg-indigo-400/10 text-indigo-300",
    mock: null,
    span: "",
  },
  {
    icon: Link,
    title: "Direct CDN links",
    body: "Copy a plain, signed MP4 URL and drop it anywhere — your editor, your CDN, your automation.",
    accent: "border-sky-300/25 bg-sky-400/10 text-sky-300",
    mock: null,
    span: "",
  },
  {
    icon: MonitorSmartphone,
    title: "Made for every screen",
    body: "Phone, tablet, desktop — fluid layouts, keyboard navigation, visible focus rings and reduced-motion support out of the box.",
    accent: "border-fuchsia-300/25 bg-fuchsia-400/10 text-fuchsia-300",
    mock: null,
    span: "",
  },
  {
    icon: Code2,
    title: "Open & self-hostable",
    body: "The entire app is open source. npm install, add a Postgres URL, ship your own instance in minutes — Dockerfile and README included.",
    accent: "border-violet-300/25 bg-violet-400/10 text-violet-300",
    mock: null,
    span: "md:col-span-2",
  },
];

export default function Features() {
  return (
    <section id="features" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="aurora aurora-cyan right-[-16%] top-[-8%] h-[26rem] w-[34rem] opacity-25" />
        <div className="aurora aurora-fuchsia left-[-16%] bottom-[-10%] h-[26rem] w-[32rem] opacity-20" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.3em] text-cyan-300/85">
              Why Vapor
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              <span className="text-sheen">A downloader built like</span>{" "}
              <span className="text-gradient">a premium product</span>
            </h2>
          </div>
          <p className="max-w-xs text-[13px] leading-relaxed text-slate-500">
            Every detail — from probe latency to focus rings — is engineered to feel effortless.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
          {FEATS.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <TiltCard key={i} maxTilt={6} className={feat.span}>
                <div className="glass group flex h-full flex-col p-6 transition-colors duration-500 hover:border-white/20">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${feat.accent}`}>
                    <Icon size={21} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-4 font-display text-[16.5px] font-semibold text-slate-100">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">{feat.body}</p>
                  {feat.mock}
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
