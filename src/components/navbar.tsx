"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Sparkles, X } from "lucide-react";
import Logo from "./logo";
import GithubIcon from "./github-icon";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 sm:px-6 pt-3 sm:pt-4">
      <nav
        className={`w-full max-w-6xl rounded-2xl border transition-all duration-500 ease-out ${
          scrolled
            ? "border-white/12 bg-[#0a101f]/80 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
            : "border-white/8 bg-white/[0.04] backdrop-blur-xl"
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex h-14 sm:h-16 items-center justify-between gap-2 pl-3 sm:pl-5 pr-2 sm:pr-3">
          <a href="#home" aria-label="Vapor home" className="shrink-0 rounded-xl">
            <Logo size={34} />
          </a>

          <div className="hidden md:flex items-center gap-1 text-sm text-slate-300">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-xl px-3.5 py-2 transition-colors duration-200 hover:text-cyan-200 hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="View the project on GitHub"
              className="btn-ghost hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-300"
            >
              <GithubIcon size={18} />
            </a>
            <a
              href="#download"
              className="btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 sm:px-5 text-[13px] font-bold tracking-tight"
            >
              <Sparkles size={15} strokeWidth={2.25} className="relative z-[1]" />
              <span className="relative z-[1]">Download</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="btn-ghost inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-200 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile sheet */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden md:hidden"
            >
              <div className="px-4 pb-4 pt-1 grid gap-1 border-t border-white/8">
                {LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-[15px] font-medium text-slate-200 hover:bg-white/5 hover:text-cyan-200"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-xl px-4 py-3 text-[15px] font-medium text-slate-200 hover:bg-white/5 inline-flex items-center gap-2"
                >
                  <GithubIcon size={17} /> GitHub
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
