import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Logo from "@/components/logo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Vapor handles data: essentially nothing. No accounts, no cookies, no IPs — only an anonymous download ledger.",
};

const SECTIONS: Array<{ heading: string; body: string[] }> = [
  {
    heading: "The short version",
    body: [
      "Vapor is designed to collect as close to nothing as technically possible. There are no accounts, no sign-ups, no tracking cookies, and no advertising identifiers. We don't know who you are, and we don't want to.",
    ],
  },
  {
    heading: "What we process when you resolve a post",
    body: [
      "When you submit a URL, our server asks X's public syndication endpoint (the same surface used to render embedded tweets) for the post's media metadata. Your clipboard is read only in your browser, only after you press the Paste button, and is never transmitted anywhere except to our /api/resolve endpoint as the text you paste.",
    ],
  },
  {
    heading: "The anonymous download ledger",
    body: [
      "When you complete a download, we store a minimal ledger entry in our database: the tweet's numeric ID, the author's public handle and display name, the quality label you picked, and a timestamp. This powers the live counters and the recent-saves strip on the homepage.",
      "We do not store: IP addresses, user identifiers, cookies, the URL you typed, your download history, account details, or any analytics beacons. Ledger rows are anonymous by construction — they describe public posts, not people.",
    ],
  },
  {
    heading: "Rate limiting",
    body: [
      "To keep the service fair and resilient, in-memory sliding-window rate limits (counted per network address, kept only in RAM for about a minute) throttle excessive requests. These buckets are never persisted to disk.",
    ],
  },
  {
    heading: "Third parties",
    body: [
      "Media files are streamed directly from X's CDN (video.twimg.com) through our proxy solely to attach a proper filename for saving. X will see requests to its CDN exactly as it does for any embedded video player — subject to X's own privacy policy.",
      "Vapor does not use Google Analytics, Meta pixels, session replay, or any other third-party trackers.",
    ],
  },
  {
    heading: "Your choices and rights",
    body: [
      "Because we hold no personal data about you, there is nothing to access, export, or delete. If you want the anonymous ledger entry for a specific tweet ID removed, contact us with the tweet ID and we will delete it.",
    ],
  },
  {
    heading: "Children",
    body: [
      "Vapor is not directed at children under 13, and we knowingly collect no personal information from anyone, including children.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "If this policy ever changes, the date on this page will change with it. Material changes will be announced in the README and on the site itself.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="aurora aurora-cyan left-[-20%] top-[-10%] h-[28rem] w-[36rem] opacity-30" />
        <div className="aurora aurora-indigo right-[-20%] top-[30%] h-[28rem] w-[36rem] opacity-25" />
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
          <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.28em] text-emerald-300/90">
            <ShieldCheck size={13} /> Privacy Policy
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            We collect almost nothing, <span className="text-gradient">on purpose.</span>
          </h1>
          <p className="mt-3 text-[12px] text-slate-500">Last updated: February 2026</p>

          <div className="mt-8 grid gap-7">
            {SECTIONS.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-[16px] font-semibold text-slate-100">
                  {section.heading}
                </h2>
                {section.body.map((paragraph, i) => (
                  <p key={i} className="mt-2 text-[13.5px] leading-relaxed text-slate-400">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
