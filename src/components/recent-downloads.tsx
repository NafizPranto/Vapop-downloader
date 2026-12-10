"use client";

import { useEffect, useState } from "react";
import { Activity, Download, Inbox } from "lucide-react";

type LedgerEntry = {
  id: number;
  tweetId: string;
  authorHandle: string;
  authorName: string;
  thumbnailUrl: string | null;
  variantLabel: string;
  resolution: string | null;
  fileSize: number | null;
  createdAt: string;
};

function timeAgo(iso: string): string {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function RecentDownloads() {
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/history", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (!alive) return;
          if (data?.ok) setEntries(data.recent as LedgerEntry[]);
          else setFailed(true);
        })
        .catch(() => alive && setFailed(true));

    void load();
    const interval = window.setInterval(load, 20000);
    const onDone = () => void load();
    window.addEventListener("vapor:downloaded", onDone);
    return () => {
      alive = false;
      window.clearInterval(interval);
      window.removeEventListener("vapor:downloaded", onDone);
    };
  }, []);

  return (
    <section aria-labelledby="ledger-heading" className="relative border-y border-white/[0.06] bg-white/[0.015] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="ledger-heading"
            className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.28em] text-slate-500"
          >
            <Activity size={13} className="text-emerald-400" />
            Live ledger — latest saves
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
          </h2>
          <p className="hidden text-[10.5px] text-slate-600 sm:block">Anonymous · refreshes automatically</p>
        </div>

        {failed ? (
          <p className="mt-5 text-[12px] text-slate-600">Ledger temporarily unavailable — downloads still work fine.</p>
        ) : entries === null ? (
          <div className="mt-5 flex gap-3 overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="shimmer h-[7.5rem] w-44 shrink-0 rounded-xl" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-8 text-center">
            <Inbox size={22} className="text-slate-600" />
            <p className="text-[13px] text-slate-500">
              Nothing saved yet — be the first. Every completed download appears here in real time.
            </p>
            <a href="#download" className="text-[11.5px] font-semibold text-cyan-300 hover:text-cyan-200">
              Grab the example video above ↑
            </a>
          </div>
        ) : (
          <ul className="mt-5 flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="group w-44 shrink-0 overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.035] transition-colors hover:border-cyan-300/25"
              >
                <div className="relative h-20 w-full overflow-hidden bg-slate-900">
                  {entry.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.thumbnailUrl}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Download size={18} className="text-slate-700" />
                    </div>
                  )}
                  <span className="absolute right-1.5 top-1.5 rounded-md border border-black/40 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-cyan-200 backdrop-blur-sm">
                    {entry.variantLabel}
                  </span>
                </div>
                <div className="px-2.5 py-2">
                  <p className="truncate text-[11px] font-semibold text-slate-300">
                    @{entry.authorHandle}
                  </p>
                  <p className="mt-0.5 flex items-center justify-between text-[9.5px] text-slate-600">
                    <span className="truncate">{entry.resolution ?? "MP4"}</span>
                    <span className="shrink-0 tabular-nums">{timeAgo(entry.createdAt)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
