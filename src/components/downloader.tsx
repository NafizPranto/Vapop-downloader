"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarDays,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Film,
  Heart,
  Link2,
  Loader2,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Video,
  X,
  Zap,
  CircleCheck,
  CircleX,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  formatBytes,
  formatCount,
  formatDuration,
  type ResolvedTweet,
  type Variant,
  type VideoMedia,
} from "@/lib/twitter";

type Status = "idle" | "loading" | "error" | "success";

type ApiSuccess = { ok: true; tweet: ResolvedTweet };
type ApiFailure = { ok: false; code?: string; error: string };

const EXAMPLES = [
  {
    label: "historyinmemes · 720p",
    url: "https://x.com/historyinmemes/status/1790637656616943991",
  },
  {
    label: "JocelynVLaidlaw · 2 videos",
    url: "https://x.com/JocelynVLaidlaw/status/1600649710662213632",
  },
];

type DownloadState = {
  key: string;
  received: number;
  total: number | null;
  done: boolean;
};

export default function Downloader() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [tweet, setTweet] = useState<ResolvedTweet | null>(null);
  const [activeMedia, setActiveMedia] = useState(0);
  const [downloading, setDownloading] = useState<DownloadState | null>(null);
  const [completedKeys, setCompletedKeys] = useState<Set<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);
  const lastTickRef = useRef(0);
  const startedAtRef = useRef(0);
  const [speed, setSpeed] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setUrl("");
    setStatus("idle");
    setError(null);
    setTweet(null);
    setActiveMedia(0);
    setDownloading(null);
    setCompletedKeys(new Set());
    setSpeed(null);
    inputRef.current?.focus();
  }, []);

  const analyze = useCallback(
    async (rawUrl?: string) => {
      const target = (rawUrl ?? url).trim();
      if (!target) {
        toast("Paste an X post link first — or try an example below.", "info");
        inputRef.current?.focus();
        return;
      }
      abortRef.current?.abort();
      setStatus("loading");
      setError(null);
      setTweet(null);
      setCompletedKeys(new Set());
      setDownloading(null);

      try {
        const res = await fetch("/api/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: target }),
        });
        const data = (await res.json()) as ApiSuccess | ApiFailure;
        if (!data.ok) {
          setStatus("error");
          setError({ code: data.code, message: data.error });
          return;
        }
        setTweet(data.tweet);
        setActiveMedia(0);
        setStatus("success");
        toast("Post resolved — pick your quality.", "success");
      } catch {
        setStatus("error");
        setError({
          message: "Network hiccup while talking to our resolver. Check your connection and retry.",
        });
      }
    },
    [url],
  );

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast("Clipboard is empty.", "info");
        return;
      }
      setUrl(text.trim());
      toast("Link pasted from clipboard.", "info");
    } catch {
      toast("Clipboard access was blocked — press Ctrl/⌘ + V instead.", "info");
      inputRef.current?.focus();
    }
  }, []);

  const clear = useCallback(() => {
    setUrl("");
    setStatus((s) => (s === "loading" ? s : "idle"));
    setError(null);
    inputRef.current?.focus();
  }, []);

  const media: VideoMedia | null = tweet?.media?.[activeMedia] ?? tweet?.media?.[0] ?? null;

  const copyLink = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(label, "success");
    } catch {
      toast("Couldn't access the clipboard.", "error");
    }
  }, []);

  const startDownload = useCallback(
    async (variant: Variant) => {
      if (!tweet || !media) return;
      const key = `${media.index}:${variant.label}:${variant.bitrate ?? "q"}`;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      startedAtRef.current = performance.now();
      lastTickRef.current = 0;
      setSpeed(null);
      setDownloading({ key, received: 0, total: variant.bytes, done: false });

      const filename = `vapor-x-${tweet.author.screenName}-${tweet.id}-${variant.label}.mp4`
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .toLowerCase();

      const params = new URLSearchParams({
        url: variant.url,
        name: filename,
        tweet: tweet.id,
        handle: tweet.author.screenName,
        name_author: tweet.author.name,
        text: tweet.text,
        thumb: media.thumbnail ?? "",
        avatar: tweet.author.avatar ?? "",
        label: variant.label,
        resolution: variant.width && variant.height ? `${variant.width}x${variant.height}` : "",
        bitrate: String(variant.bitrate ?? ""),
        bytes: String(variant.bytes ?? ""),
      });

      try {
        const res = await fetch(`/api/download?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          let message = `Download failed (HTTP ${res.status}).`;
          try {
            const body = (await res.json()) as { error?: string };
            if (body?.error) message = body.error;
          } catch {
            /* non-JSON error body */
          }
          throw new Error(message);
        }

        const totalHeader = Number(res.headers.get("content-length"));
        const total = Number.isFinite(totalHeader) && totalHeader > 0 ? totalHeader : variant.bytes;

        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;

          const now = performance.now();
          if (now - lastTickRef.current > 120) {
            lastTickRef.current = now;
            const elapsed = Math.max((now - startedAtRef.current) / 1000, 0.25);
            setSpeed(received / elapsed);
            setDownloading({ key, received, total, done: false });
          }
        }

        const blob = new Blob(chunks as BlobPart[], { type: "video/mp4" });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 8000);

        setDownloading({ key, received, total, done: true });
        setCompletedKeys((prev) => new Set(prev).add(key));
        setSpeed(null);
        toast(`Saved ${filename}`, "success");
        window.dispatchEvent(new CustomEvent("vapor:downloaded"));
        // clear the transient "done" progress state — unless a new download already began
        window.setTimeout(() => {
          setDownloading((current) => (current?.key === key && current.done ? null : current));
        }, 2200);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          toast("Download cancelled.", "info");
        } else if (err instanceof Error && err.name === "AbortError") {
          toast("Download cancelled.", "info");
        } else {
          toast(err instanceof Error ? err.message : "Download failed.", "error");
        }
        setDownloading(null);
        setSpeed(null);
      }
    },
    [media, tweet],
  );

  const cancelDownload = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const progressPct =
    downloading && downloading.total && downloading.total > 0
      ? Math.min(100, (downloading.received / downloading.total) * 100)
      : null;

  return (
    <div id="download" className="w-full scroll-mt-28">
      {/* ============ INPUT PANEL ============ */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void analyze();
        }}
        className="glass url-field relative z-10 flex flex-col gap-2 p-2 sm:flex-row sm:items-center sm:gap-2 sm:rounded-2xl"
      >
        <div className="flex h-12 sm:h-14 flex-1 items-center gap-2.5 pl-3 sm:pl-4">
          <Link2 size={19} className="shrink-0 text-cyan-300/80" strokeWidth={2} />
          <label htmlFor="tweet-url" className="sr-only">
            X.com post URL
          </label>
          <input
            ref={inputRef}
            id="tweet-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              if (status === "error") setStatus("idle");
            }}
            onPaste={() => {
              // allow the browser to paste, then we just keep the state
            }}
            placeholder="Paste an X.com post URL…  e.g. https://x.com/user/status/…"
            className="h-full w-full bg-transparent text-[15px] sm:text-base text-slate-100 placeholder:text-slate-500 outline-none"
            aria-describedby="url-help"
          />
          {url && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear input"
              className="shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
            >
              <X size={17} />
            </button>
          )}
          <button
            type="button"
            onClick={pasteFromClipboard}
            className="btn-ghost inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold text-slate-300"
          >
            <ClipboardPaste size={14} />
            <span className="hidden xs:inline">Paste</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="btn-primary inline-flex h-12 sm:h-14 items-center justify-center gap-2 rounded-xl sm:rounded-2xl px-6 sm:px-8 text-[15px] font-extrabold tracking-tight text-[#04121a]"
        >
          {status === "loading" ? (
            <>
              <Loader2 size={19} className="relative z-[1] animate-spin" strokeWidth={2.5} />
              <span className="relative z-[1]">Analyzing…</span>
            </>
          ) : (
            <>
              <Download size={19} className="relative z-[1]" strokeWidth={2.5} />
              <span className="relative z-[1]">Get Video</span>
            </>
          )}
        </button>
      </form>

      {/* compliance microcopy + examples */}
      <div
        id="url-help"
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 pl-1 text-[11px] text-slate-500"
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={12} className="text-emerald-400/90" /> Public posts only — we never bypass controls
        </span>
        <span className="hidden sm:inline text-slate-700">•</span>
        <span className="inline-flex items-center gap-1.5">
          <Zap size={12} className="text-amber-300/90" /> No login, no API keys
        </span>
        <span className="hidden md:inline text-slate-700">•</span>
        <span className="hidden md:inline-flex items-center gap-1.5">
          <CircleCheck size={12} className="text-sky-400/90" /> Free forever
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 pl-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Try it
        </span>
        {EXAMPLES.map((example) => (
          <button
            key={example.url}
            type="button"
            onClick={() => {
              setUrl(example.url);
              void analyze(example.url);
            }}
            className="group inline-flex items-center gap-1.5 rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] py-1.5 pl-3 pr-2.5 text-[11px] font-medium text-cyan-200/90 transition hover:border-cyan-300/35 hover:bg-cyan-300/[0.12] hover:text-cyan-100"
          >
            {example.label}
            <Zap size={11} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      {/* ============ STATES ============ */}
      <AnimatePresence mode="wait">
        {status === "loading" && (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="glass-soft mt-5 flex flex-col gap-4 overflow-hidden p-4 sm:flex-row sm:p-5"
            aria-live="polite"
            aria-busy="true"
          >
            <div className="shimmer relative h-40 w-full overflow-hidden rounded-xl sm:h-44 sm:w-64">
              <div className="animate-scan absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent" />
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <div className="shimmer h-5 w-2/3 rounded-lg" />
              <div className="shimmer h-4 w-full rounded-lg" />
              <div className="shimmer h-4 w-4/5 rounded-lg" />
              <div className="mt-auto flex gap-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="shimmer h-9 w-24 rounded-lg" />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {status === "error" && error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            role="alert"
            className="mt-5 overflow-hidden rounded-2xl border border-rose-400/20 bg-gradient-to-br from-rose-500/[0.12] to-rose-950/30 p-5 backdrop-blur-xl"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/15">
                <AlertTriangle size={18} className="text-rose-300" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[15px] font-semibold text-rose-100">
                  {error.code === "no_video" ? "No video in this post" : "Couldn't fetch that post"}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-rose-200/80">{error.message}</p>
                <ul className="mt-3 grid gap-1.5 text-[11.5px] text-rose-200/60">
                  {error.code === "no_video" ? (
                    <>
                      <li>· The post must contain a native X video or GIF (not a link to YouTube).</li>
                      <li>· Quote-posts with a video usually work — open the quoted post and paste its link instead.</li>
                    </>
                  ) : (
                    <>
                      <li>· Only public, non-deleted posts with /status/ in the URL are supported.</li>
                      <li>· Private, protected, age-restricted and subscriber-only posts stay inaccessible — by design.</li>
                    </>
                  )}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void analyze()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300/25 bg-rose-400/10 px-3.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-400/20"
                  >
                    <RotateCcw size={13} /> Retry
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUrl(EXAMPLES[0].url);
                      void analyze(EXAMPLES[0].url);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    <Zap size={13} /> Load a working example
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {status === "success" && tweet && media && (
          <motion.section
            key="result"
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="glass-deep edge relative z-10 mt-5 overflow-hidden"
            aria-live="polite"
          >
            {/* top progress hairline */}
            {downloading && (
              <div className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-white/5">
                {progressPct != null ? (
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                ) : (
                  <div className="animate-progress-indeterminate h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400" />
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                Post resolved — ready
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={`https://x.com/${tweet.author.screenName}/status/${tweet.id}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold text-slate-300"
                >
                  Open on X <ExternalLink size={11} />
                </a>
                <button
                  type="button"
                  onClick={reset}
                  className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold text-slate-300"
                >
                  <RotateCcw size={11} /> New link
                </button>
              </div>
            </div>

            {/* multi-video tabs */}
            {tweet.media.length > 1 && (
              <div className="flex items-center gap-2 px-5 pt-4">
                {tweet.media.map((m, i) => (
                  <button
                    key={m.index}
                    type="button"
                    onClick={() => setActiveMedia(i)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-semibold transition ${
                      i === activeMedia
                        ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"
                        : "border-white/10 bg-white/[0.04] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Film size={12} /> Video {i + 1} of {tweet.media.length}
                  </button>
                ))}
              </div>
            )}

            <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              {/* ------- preview column ------- */}
              <div className="min-w-0">
                <div
                  className="relative overflow-hidden rounded-2xl border border-white/10 bg-black"
                  style={{ aspectRatio: media.width && media.height ? `${media.width} / ${media.height}` : "16 / 9", maxHeight: 340 }}
                >
                  <video
                    key={media.variants[0]?.url}
                    src={media.variants[0]?.url}
                    poster={media.thumbnail ?? undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain bg-black"
                    aria-label="Video preview from the X post"
                  />
                  {media.type === "animated_gif" && (
                    <span className="absolute left-3 top-3 rounded-md border border-fuchsia-300/30 bg-fuchsia-500/20 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-fuchsia-200 backdrop-blur">
                      GIF → MP4
                    </span>
                  )}
                </div>

                {/* author + meta */}
                <div className="mt-4 flex items-start gap-3">
                  {tweet.author.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tweet.author.avatar}
                      alt={`${tweet.author.name} avatar`}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-full border border-white/15 object-cover"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-sm font-bold text-slate-300">
                      {tweet.author.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[14px] font-semibold text-slate-100">
                      <span className="truncate">{tweet.author.name}</span>
                      {tweet.author.verified && (
                        <BadgeCheck size={15} className="shrink-0 text-sky-400" aria-label="Verified account" />
                      )}
                    </p>
                    <p className="truncate text-[12px] text-slate-500">@{tweet.author.screenName}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-300">
                  {tweet.text}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  {formatDuration(media.durationMs) && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">
                      <Video size={11} /> {formatDuration(media.durationMs)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">
                    <Heart size={11} /> {formatCount(tweet.favoriteCount)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">
                    <MessageCircle size={11} /> {formatCount(tweet.conversationCount)}
                  </span>
                  {tweet.createdAt && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">
                      <CalendarDays size={11} />{" "}
                      {new Date(tweet.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  {tweet.isPossiblySensitive && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/20 bg-amber-400/10 px-2 py-1 text-amber-200">
                      <AlertTriangle size={11} /> Sensitive
                    </span>
                  )}
                </div>
              </div>

              {/* ------- quality column ------- */}
              <div className="min-w-0">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Available qualities
                  </p>
                  <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] font-semibold text-slate-400">
                    {media.variants.length} option{media.variants.length === 1 ? "" : "s"}
                  </span>
                </div>

                {/* best-quality CTA */}
                <button
                  type="button"
                  disabled={Boolean(downloading && !downloading.done)}
                  onClick={() => media.variants[0] && void startDownload(media.variants[0])}
                  className="btn-primary group mb-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold text-[#04121a] disabled:opacity-60"
                >
                  <Download size={17} className="relative z-[1]" strokeWidth={2.5} />
                  <span className="relative z-[1]">
                    Download best quality — {media.variants[0]?.label}
                  </span>
                </button>

                <div className="grid gap-2" role="list" aria-label="Video quality options">
                  {media.variants.map((variant) => {
                    const key = `${media.index}:${variant.label}:${variant.bitrate ?? "q"}`;
                    const isThisDownloading = downloading?.key === key && !downloading.done;
                    const isDone = completedKeys.has(key);
                    const size = formatBytes(variant.bytes);
                    const thisPct =
                      isThisDownloading && downloading?.total
                        ? Math.min(100, (downloading.received / downloading.total) * 100)
                        : null;

                    return (
                      <div
                        key={key}
                        role="listitem"
                        className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.035] p-2.5 transition-colors duration-300 hover:border-cyan-300/25 hover:bg-white/[0.055]"
                      >
                        {isThisDownloading && thisPct != null && (
                          <div
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400/15 to-indigo-400/15 transition-[width] duration-150"
                            style={{ width: `${thisPct}%` }}
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-white/10 bg-slate-950/60">
                          <span className="font-display text-[13px] font-bold leading-none text-slate-100">
                            {variant.label}
                          </span>
                          <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
                            MP4
                          </span>
                        </div>

                        <div className="relative min-w-0 flex-1">
                          <p className="text-[12px] font-semibold text-slate-200">
                            {variant.width && variant.height
                              ? `${variant.width}×${variant.height}`
                              : "Resolution auto"}
                            {variant.bitrate && (
                              <span className="text-slate-500"> · {(variant.bitrate / 1_000_000).toFixed(2)} Mbps</span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-slate-500">
                            {isThisDownloading ? (
                              <>
                                {formatBytes(downloading!.received)} received
                                {speed ? ` · ${formatBytes(speed)}/s` : ""}
                                {thisPct != null ? ` · ${thisPct.toFixed(0)}%` : " · …"}
                              </>
                            ) : size ? (
                              `~${size} file`
                            ) : (
                              "Size detected during download"
                            )}
                          </p>
                        </div>

                        <div className="relative flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void copyLink(variant.url, `Direct CDN link copied (${variant.label})`)}
                            aria-label={`Copy direct CDN link for ${variant.label}`}
                            title="Copy direct CDN link"
                            className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-400 opacity-80 transition hover:border-white/20 hover:text-slate-100"
                          >
                            <Copy size={13} />
                          </button>

                          {isThisDownloading ? (
                            <button
                              type="button"
                              onClick={cancelDownload}
                              aria-label="Cancel download"
                              title="Cancel download"
                              className="rounded-lg border border-rose-300/25 bg-rose-500/15 p-2 text-rose-300 transition hover:bg-rose-500/25"
                            >
                              <CircleX size={15} />
                            </button>
                          ) : isDone ? (
                            <button
                              type="button"
                              onClick={() => void startDownload(variant)}
                              aria-label={`Download ${variant.label} again`}
                              title="Saved ✓ — click to download again"
                              className="rounded-lg border border-emerald-300/30 bg-emerald-400/15 p-2 text-emerald-300 transition hover:bg-emerald-400/25"
                            >
                              <CircleCheck size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void startDownload(variant)}
                              aria-label={`Download ${variant.label} MP4`}
                              title={`Download ${variant.label}`}
                              className="rounded-lg border border-cyan-300/25 bg-cyan-400/10 p-2 text-cyan-300 transition hover:bg-cyan-400/20 hover:text-cyan-100"
                            >
                              <Download size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2.5 flex items-center gap-1.5 text-[10px] leading-relaxed text-slate-600">
                  <ShieldCheck size={10} className="shrink-0" />
                  Only download videos you own or have permission to save. Direct CDN links expire — re-resolve if a link goes stale.
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="mt-4 text-[10.5px] uppercase tracking-[0.22em] text-slate-700 pl-1">
        No account · No watermark · No file-size caps
      </div>
    </div>
  );
}
