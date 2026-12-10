"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clapperboard,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";
import Downloader from "./downloader";

function useCountUp(target: number | null, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target == null) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(2, -10 * p);
      setValue(Math.round(target * (p === 1 ? 1 : eased)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function LiveDownloadCount() {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/history", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (alive && data?.ok) setTotal(data.total as number);
        })
        .catch(() => {});
    void load();
    const onDone = () => void load();
    window.addEventListener("vapor:downloaded", onDone);
    return () => {
      alive = false;
      window.removeEventListener("vapor:downloaded", onDone);
    };
  }, []);

  const animated = useCountUp(total);
  return (
    <span className="tabular-nums">
      {total == null ? "…" : animated.toLocaleString()}
    </span>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 34, filter: "blur(8px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Hero() {
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* backdrop wash */}
      <div aria-hidden="true" className="absolute inset-0">
        <div className="grid-lines absolute inset-0" />
        <div className="aurora aurora-cyan left-[-14%] top-[-12%] h-[34rem] w-[42rem]" />
        <div className="aurora aurora-indigo right-[-16%] top-[8%] h-[36rem] w-[44rem]" />
        <div className="aurora aurora-fuchsia bottom-[-22%] left-[22%] h-[36rem] w-[46rem] opacity-45" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-abyss/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-abyss via-abyss/60 to-transparent" />
      </div>

      {/* floating accent cards (desktop) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden xl:block">
        <div className="animate-float-y absolute left-[4.5%] top-[30%] rotate-[-4deg]">
          <div className="glass-soft flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-300/25 bg-emerald-400/10">
              <CheckCircle2 size={18} className="text-emerald-300" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-100">Saved to device</p>
              <p className="text-[10px] text-slate-500">vapor-x-historyinmemes-…-720p.mp4</p>
            </div>
          </div>
        </div>

        <div className="animate-float-y absolute right-[4%] top-[24%] rotate-[3.5deg]" style={{ animationDelay: "-2.4s" }}>
          <div className="glass-soft flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/25 bg-amber-400/10">
              <Zap size={18} className="text-amber-300" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-100">Resolved in 0.84s</p>
              <p className="text-[10px] text-slate-500">3 qualities · 720p highest</p>
            </div>
          </div>
        </div>

        <div className="animate-float-y absolute bottom-[24%] left-[5.5%] rotate-[2deg]" style={{ animationDelay: "-4.1s" }}>
          <div className="glass-soft flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-300/25 bg-indigo-400/10">
              <Clapperboard size={18} className="text-indigo-300" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-100">3 qualities found</p>
              <div className="mt-0.5 flex items-end gap-1">
                {[10, 16, 24].map((h) => (
                  <span
                    key={h}
                    className="w-1.5 rounded-sm bg-gradient-to-t from-cyan-400/70 to-fuchsia-400/70"
                    style={{ height: h }}
                  />
                ))}
                <span className="ml-1 text-[10px] text-slate-500">270p · 360p · 720p</span>
              </div>
            </div>
          </div>
        </div>

        <div className="animate-float-y absolute bottom-[28%] right-[5%] rotate-[-3deg]" style={{ animationDelay: "-1.2s" }}>
          <div className="glass-soft flex items-center gap-2.5 px-4 py-3">
            <ShieldCheck size={16} className="text-emerald-300/90" />
            <p className="text-[10.5px] font-semibold text-slate-300">
              Public posts only —<br />no control bypassing, ever
            </p>
          </div>
        </div>
      </div>

      {/* content */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-14 pt-24 text-center sm:px-6 sm:pt-28">
        <motion.div
          custom={0}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/[0.07] py-1.5 pl-2 pr-4 backdrop-blur-md"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500">
            <Sparkles size={11} className="text-[#04060c]" strokeWidth={2.5} />
          </span>
          <span className="text-[11px] font-semibold tracking-wide text-cyan-100/90">
            Fast, free &amp; anonymous — no account required
          </span>
        </motion.div>

        <motion.h1
          custom={1}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="font-display text-[2.65rem] font-bold leading-[1.02] tracking-[-0.03em] text-balance sm:text-6xl sm:leading-[0.98] lg:text-[4.6rem]"
        >
          <span className="text-sheen">Download X.com videos</span>
          <br />
          <span className="text-gradient">in crystal clarity.</span>
        </motion.h1>

        <motion.p
          custom={2}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed text-slate-400 sm:text-lg"
        >
          Paste any public{" "}
          <span className="font-semibold text-slate-200">x.com</span> or{" "}
          <span className="font-semibold text-slate-200">twitter.com</span> post link. Vapor pulls the
          original MP4 in <span className="text-slate-200">every quality the post offers</span> — free,
          anonymous, and straight to your device.
        </motion.p>

        <motion.div custom={3} initial="hidden" animate="show" variants={fadeUp} className="mt-8 w-full text-left">
          <Downloader />
        </motion.div>

        {/* stats */}
        <motion.dl
          custom={4}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="mt-9 grid grid-cols-3 items-center gap-2 sm:gap-8"
        >
          <div className="flex flex-col items-center">
            <dt className="order-2 mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[10.5px]">
              Videos downloaded
            </dt>
            <dd className="order-1 font-display text-xl font-bold text-slate-100 sm:text-3xl">
              <LiveDownloadCount />
            </dd>
          </div>
          <div className="flex flex-col items-center border-x border-white/[0.07] px-2 sm:px-8">
            <dt className="order-2 mt-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[10.5px]">
              <Timer size={10} /> Avg. resolve
            </dt>
            <dd className="order-1 font-display text-xl font-bold text-slate-100 sm:text-3xl">
              &lt;2<span className="text-cyan-300">s</span>
            </dd>
          </div>
          <div className="flex flex-col items-center">
            <dt className="order-2 mt-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[10.5px]">
              <CircleDollarSign size={10} /> Cost
            </dt>
            <dd className="order-1 font-display text-xl font-bold text-slate-100 sm:text-3xl">
              $<span className="text-gradient">0</span>
            </dd>
          </div>
        </motion.dl>

        <p className="mt-6 inline-flex max-w-md items-center gap-2 text-[10px] leading-relaxed text-slate-600 sm:text-[10.5px]">
          <BadgeCheck size={12} className="shrink-0 text-slate-500" />
          Download only content you own or hold rights to. Respect copyright and X&rsquo;s Terms of Service.
        </p>
      </div>

      {/* scroll cue */}
      <a
        href="#how-it-works"
        className="absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-slate-600 transition-colors hover:text-slate-300 sm:flex"
        aria-label="Scroll to how it works"
      >
        <span className="text-[9.5px] font-bold uppercase tracking-[0.3em]">How it works</span>
        <ChevronDown size={18} className="animate-bounce" />
      </a>
    </section>
  );
}
