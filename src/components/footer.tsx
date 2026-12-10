import { ArrowRight, ShieldCheck } from "lucide-react";
import Logo from "./logo";
import GithubIcon from "./github-icon";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06]">
      {/* CTA band */}
      <div className="relative border-b border-white/[0.06]">
        <div aria-hidden="true" className="absolute inset-0">
          <div className="aurora aurora-fuchsia left-1/2 top-1/2 h-[26rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 opacity-30" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-5xl">
            <span className="text-sheen">Your next download is</span>
            <br />
            <span className="text-gradient">one paste away.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[14px] text-slate-400">
            Free forever. No account. No watermark. Just the original video, straight from X&rsquo;s CDN
            to your device.
          </p>
          <a
            href="#download"
            className="btn-primary mt-8 inline-flex h-13 items-center gap-2 rounded-2xl px-8 py-4 text-[15px] font-extrabold text-[#04121a]"
          >
            <span className="relative z-[1]">Start downloading</span>
            <ArrowRight size={18} className="relative z-[1]" strokeWidth={2.5} />
          </a>
        </div>
      </div>

      {/* main footer */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo size={36} />
            <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-slate-500">
              Vapor resolves public X (Twitter) posts and streams the original MP4 to your device —
              free, anonymous, no account required.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300/15 bg-emerald-400/[0.06] px-3 py-1.5 text-[10.5px] font-semibold text-emerald-300/90">
              <ShieldCheck size={12} /> Anonymous ledger — no IPs, no cookies
            </p>
          </div>

          <nav className="md:col-span-2" aria-label="Product">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-600">Product</p>
            <ul className="mt-3 grid gap-2 text-[12.5px] text-slate-400">
              <li><a href="#download" className="transition hover:text-cyan-200">Downloader</a></li>
              <li><a href="#how-it-works" className="transition hover:text-cyan-200">How it works</a></li>
              <li><a href="#features" className="transition hover:text-cyan-200">Features</a></li>
              <li><a href="#faq" className="transition hover:text-cyan-200">FAQ</a></li>
            </ul>
          </nav>

          <nav className="md:col-span-2" aria-label="Legal">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-600">Legal</p>
            <ul className="mt-3 grid gap-2 text-[12.5px] text-slate-400">
              <li><a href="/privacy" className="transition hover:text-cyan-200">Privacy</a></li>
              <li><a href="/terms" className="transition hover:text-cyan-200">Terms</a></li>
              <li><a href="/terms#responsible-use" className="transition hover:text-cyan-200">Responsible use</a></li>
            </ul>
          </nav>

          <nav className="md:col-span-4" aria-label="Project">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-600">Open source</p>
            <ul className="mt-3 grid gap-2 text-[12.5px] text-slate-400">
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 transition hover:text-cyan-200"
                >
                  <GithubIcon size={14} /> Star on GitHub
                </a>
              </li>
              <li><a href="https://github.com" target="_blank" rel="noreferrer noopener" className="transition hover:text-cyan-200">Self-host with Docker</a></li>
              <li><a href="https://github.com" target="_blank" rel="noreferrer noopener" className="transition hover:text-cyan-200">README &amp; setup guide</a></li>
            </ul>
          </nav>
        </div>

        {/* fine print */}
        <div className="mt-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:p-5">
          <p className="text-[10.5px] leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-500">Important:</span> Vapor is an independent
            tool and is not affiliated with, endorsed by, or connected to X Corp. &ldquo;X&rdquo; and
            &ldquo;Twitter&rdquo; are trademarks of X Corp. Vapor never authenticates to X, never
            accesses private, protected, age-restricted or subscriber-only content, and never bypasses
            DRM or technical access controls. Download only videos you own or have permission to save,
            and respect applicable copyright law as well as the X Terms of Service. Direct CDN links
            are served by X and may expire at any time.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-[11px] text-slate-600 sm:flex-row">
          <p>© {new Date().getFullYear()} Vapor. All rights reserved.</p>
          <ul className="flex items-center gap-5">
            <li><a href="/privacy" className="transition hover:text-slate-300">Privacy Policy</a></li>
            <li><a href="/terms" className="transition hover:text-slate-300">Terms of Service</a></li>
            <li className="inline-flex items-center gap-1.5 text-emerald-400/80">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Operational
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
