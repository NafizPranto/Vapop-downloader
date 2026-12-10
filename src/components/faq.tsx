"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";

const FAQS = [
  {
    q: "Is it legal to download videos from X (Twitter)?",
    a: "It depends on rights, not on the tool. Downloading videos you own, that are licensed for reuse, or that the rights holder gave you permission to save is generally fine. Saving and re-uploading someone else's content without permission can infringe copyright. This site is designed for your own videos, permitted downloads, and personal archival — we don't grant rights, and this isn't legal advice.",
  },
  {
    q: "Which links does Vapor support?",
    a: "Any public status URL on x.com or twitter.com — including mobile.twitter.com, m.twitter.com, and fxtwitter/vxtwitter/fixupx mirrors — with or without a trailing /video/1 suffix. The post must contain a native X video or GIF. Photos-only and text-only posts have nothing to convert to MP4, and profiles, search pages, Spaces and communities aren't post links.",
  },
  {
    q: "Why won't my post resolve?",
    a: "The most common reasons: the post is deleted, private, age-restricted or subscriber-only; the account protected its posts; or the post simply has no native video (e.g. it links out to YouTube). Vapor intentionally relies on X's public embed surface, so anything X won't show an anonymous visitor stays inaccessible — we never bypass those walls.",
  },
  {
    q: "What quality and size will I get?",
    a: "Exactly the variants X generated for that post — typically 270p, 360p and 720p, and up to 1080p for high-resolution uploads. We never upscale or re-encode; you receive the original CDN bytes, so fidelity and file size match what X serves to embedded players. Smaller files are offered for low data use; pick 720p when in doubt.",
  },
  {
    q: "Do you store my downloads or personal data?",
    a: "No. There are no accounts and no tracking cookies. The only thing logged is an anonymous ledger entry — tweet ID, author handle, quality label — used for the live counters on this page. We never store IPs, clipboard contents, watch history, or which video you picked.",
  },
  {
    q: "Will this keep working? Is there a rate limit?",
    a: "Vapor depends on X's public syndication surface as-is — best effort, unversioned. If X changes or hardens it, resolution may degrade until we adapt (self-hosting lets you patch immediately). To keep the service fair for everyone, each network is limited to a reasonable number of resolutions per minute — normal personal use never hits it.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 opacity-40">
        <div className="aurora aurora-indigo h-full w-full" />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:gap-14">
        {/* left rail */}
        <div className="lg:col-span-2">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.3em] text-cyan-300/85">
            Good to know
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            <span className="text-sheen">Questions,</span>
            <br />
            <span className="text-gradient">answered.</span>
          </h2>
          <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-slate-400">
            Everything about rights, quality, privacy and limits — straight answers, no fine print
            traps. Still stuck? The in-card tips next to the paste bar cover most link issues.
          </p>
          <div className="glass-soft mt-7 inline-flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-400/10">
              <MessageCircleQuestion size={20} className="text-cyan-300" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-slate-200">Heads-up</p>
              <p className="text-[11px] leading-snug text-slate-500">
                DRM, login walls and private accounts are never bypassed — that&rsquo;s the deal.
              </p>
            </div>
          </div>
        </div>

        {/* accordion */}
        <div className="lg:col-span-3">
          <div className="grid gap-3">
            {FAQS.map((item, index) => {
              const isOpen = open === index;
              return (
                <div
                  key={index}
                  className={`overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors duration-300 ${
                    isOpen
                      ? "border-cyan-300/25 bg-cyan-400/[0.05]"
                      : "border-white/[0.07] bg-white/[0.035] hover:border-white/15"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[14px] font-semibold leading-snug text-slate-100 sm:text-[15px]">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 border-cyan-300/30 bg-cyan-400/10 text-cyan-300"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      <ChevronDown size={16} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${index}`}
                        role="region"
                        aria-labelledby={`faq-button-${index}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-white/[0.06] px-5 pb-5 pt-4 text-[13px] leading-relaxed text-slate-400">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
