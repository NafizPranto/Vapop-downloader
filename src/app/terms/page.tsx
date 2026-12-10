import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ScrollText } from "lucide-react";
import Logo from "@/components/logo";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using Vapor: public content only, rights to the videos you save, and absolutely no bypassing access controls.",
};

export default function TermsPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="aurora aurora-fuchsia right-[-20%] top-[-10%] h-[28rem] w-[36rem] opacity-30" />
        <div className="aurora aurora-indigo left-[-20%] top-[35%] h-[28rem] w-[36rem] opacity-25" />
      </div>
      <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="Back to Vapor">
            <Logo size={36} />
          </Link>
          <Link
            href="/"
            className="btn-ghost inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[12px] font-semibold text-slate-300"
          >
            <ArrowLeft size={14} /> Back
          </Link>
        </div>

        <div className="glass edge mt-10 p-6 sm:p-10">
          <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.28em] text-sky-300/90">
            <ScrollText size={13} /> Terms of Service
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            The fine print, <span className="text-gradient">kept short.</span>
          </h1>
          <p className="mt-3 text-[12px] text-slate-500">Last updated: February 2026</p>

          <div className="mt-8 grid gap-7 text-[13.5px] leading-relaxed text-slate-400">
            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">1. Acceptance</h2>
              <p className="mt-2">
                By using Vapor you agree to these terms. If you don&rsquo;t agree, please don&rsquo;t use the
                service. Vapor is provided free of charge, &ldquo;as is&rdquo;, without warranties of any
                kind — express or implied.
              </p>
            </section>

            <section id="responsible-use" className="scroll-mt-28">
              <h2 className="font-display text-[16px] font-semibold text-slate-100">2. Responsible use — the non-negotiable part</h2>
              <ul className="mt-2 grid gap-2">
                <li>• Vapor resolves <strong className="text-slate-200">public posts only</strong>. We never authenticate to X, never access private, protected, age-restricted or subscriber-only content, and never bypass DRM, rate limits built for access control purposes, or any other technical protection measure.</li>
                <li>• You may only download videos you own, have licensed, or have explicit permission to save. Saving someone else&rsquo;s content for redistribution or commercial reuse without permission is on you, not on us.</li>
                <li>• You will not use Vapor to facilitate copyright infringement, harassment, scraping at scale, or any unlawful purpose.</li>
                <li>• Rate limits exist to keep the service available for everyone. Do not attempt to circumvent them.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">3. The service</h2>
              <p className="mt-2">
                Vapor depends on X&rsquo;s public syndication surface and CDN. It is unversioned, may change
                or disappear at any time, and X may throttle or block requests without notice. Vapor
                offers no guarantee of availability, completeness, or that any given post will resolve.
                Direct CDN links are signed by X and expire; re-resolve the post if a link goes stale.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">4. No affiliation</h2>
              <p className="mt-2">
                Vapor is an independent tool and is not affiliated with, endorsed by, or connected to
                X Corp. &ldquo;X&rdquo; and &ldquo;Twitter&rdquo; are trademarks of X Corp. Use of those
                names here is nominative only, to describe what the service interoperates with.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">5. Your content</h2>
              <p className="mt-2">
                Videos you download remain the property of their respective rights holders. Vapor
                claims no ownership over any content you obtain through the service, and you grant us
                no rights to it either — we merely stream bytes on your request.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">6. Limitation of liability</h2>
              <p className="mt-2">
                To the maximum extent permitted by law, Vapor and its authors are not liable for
                indirect, incidental, special or consequential damages — including lost profits, lost
                data, or claims arising from your misuse of downloaded content — arising out of or
                related to your use of the service.
              </p>
            </section>

            <section>
              <h2 className="font-display text-[16px] font-semibold text-slate-100">7. Changes</h2>
              <p className="mt-2">
                We may update these terms as the service evolves. Continued use after an update
                constitutes acceptance. Material changes will be announced in the repository README
                and on this page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
