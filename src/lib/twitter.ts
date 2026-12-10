/**
 * Server-side helpers for resolving public X (Twitter) posts into
 * downloadable video variants.
 *
 * Strategy: X's public syndication endpoint — the same unauthenticated
 * surface that powers embedded tweets — returns the post metadata and
 * media variants for PUBLIC content only. We never authenticate, bypass
 * access controls, paywalls, DRM, or protected/private posts.
 *
 * https://cdn.syndication.twimg.com/tweet-result?id={id}&lang=en&token={token}
 */

export type Variant = {
  /** Human label e.g. "720p" */
  label: string;
  url: string;
  bitrate: number | null;
  width: number | null;
  height: number | null;
  /** Best-effort size in bytes via HEAD probe (null when unknown) */
  bytes: number | null;
};

export type VideoMedia = {
  index: number;
  type: "video" | "animated_gif";
  thumbnail: string | null;
  width: number | null;
  height: number | null;
  aspectRatio: [number, number] | null;
  durationMs: number | null;
  variants: Variant[];
};

export type ResolvedTweet = {
  id: string;
  text: string;
  createdAt: string | null;
  lang: string | null;
  favoriteCount: number;
  conversationCount: number;
  isPossiblySensitive: boolean;
  author: {
    name: string;
    screenName: string;
    avatar: string | null;
    verified: boolean;
  };
  media: VideoMedia[];
};

export type ResolveErrorCode =
  | "invalid_url"
  | "not_found"
  | "unauthorized"
  | "no_video"
  | "rate_limited"
  | "upstream_error"
  | "timeout";

export class ResolveError extends Error {
  code: ResolveErrorCode;
  constructor(code: ResolveErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

/** Extract the numeric status id from any supported x.com / twitter.com URL. */
export function extractTweetId(raw: string): string | null {
  let input = raw.trim();
  if (!input) return null;
  // tolerate missing protocol
  if (!/^https?:\/\//i.test(input)) input = "https://" + input;

  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const allowedHosts = new Set([
    "x.com",
    "twitter.com",
    "mobile.twitter.com",
    "m.twitter.com",
    "x.com.cn",
    "fixupx.com",
    "fxtwitter.com",
    "vxtwitter.com",
    "twittpr.com",
    "nitter.net",
  ]);
  const hostOk =
    allowedHosts.has(host) ||
    host.endsWith(".x.com") ||
    host.endsWith(".twitter.com");
  if (!hostOk) return null;

  const match = parsed.pathname.match(/\/status(?:es)?\/(\d{1,25})/i);
  if (!match) return null;
  return match[1];
}

/** Deterministic token expected by the syndication endpoint (Snowflake-derived). */
export function syndicationToken(id: string): string {
  // Mimics JS float precision the endpoint was built around.
  return ((Number(id) / 1e15) * Math.PI)
    .toString(36)
    .replace(/(0+|\.)/g, "");
}

const COMMON_HEIGHTS = [144, 240, 270, 360, 480, 540, 720, 1080, 1440, 2160];

function labelForHeight(height: number | null, bitrate: number | null): string {
  if (height) {
    // snap to the nearest common ladder rung
    let best = COMMON_HEIGHTS[0];
    for (const h of COMMON_HEIGHTS) if (Math.abs(h - height) < Math.abs(best - height)) best = h;
    if (Math.abs(best - height) <= 40) return `${best}p`;
    return `${height}p`;
  }
  if (bitrate) return `${Math.round(bitrate / 1000)} kbps`;
  return "MP4";
}

function dimsFromUrl(url: string): { width: number | null; height: number | null } {
  // e.g. .../vid/avc1/720x1280/xxxxx.mp4 or .../vid/720x1280/xxxxx.mp4
  const m = url.match(/\/(\d{2,4})x(\d{2,4})\//);
  if (m) return { width: Number(m[1]), height: Number(m[2]) };
  return { width: null, height: null };
}

type SyndicationMedia = {
  type?: string;
  media_url_https?: string;
  original_info?: { width?: number; height?: number };
  video_info?: {
    aspect_ratio?: [number, number];
    duration_millis?: number;
    variants?: Array<{
      content_type?: string;
      bitrate?: number;
      url?: string;
    }>;
  };
};

type SyndicationTweet = {
  __typename?: string;
  tombstone?: unknown;
  id_str?: string;
  text?: string;
  created_at?: string;
  lang?: string;
  favorite_count?: number;
  conversation_count?: number;
  possibly_sensitive?: boolean;
  user?: {
    name?: string;
    screen_name?: string;
    profile_image_url_https?: string;
    is_blue_verified?: boolean;
    verified?: boolean;
  };
  mediaDetails?: SyndicationMedia[];
};

const UPSTREAM_HEADERS = {
  // yt-dlp and react-tweet both request the syndication surface as a bot;
  // anonymous embeds would not be able to render otherwise.
  "User-Agent": "Googlebot",
  Accept: "application/json",
};

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 10_000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: { ...(init.headers as Record<string, string>), ...UPSTREAM_HEADERS },
    });
  } finally {
    clearTimeout(timer);
  }
}

/** Best-effort size probe. Never throws — returns null on any failure. */
async function probeContentLength(url: string): Promise<number | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      let res = await fetch(url, {
        method: "HEAD",
        signal: controller.signal,
        cache: "no-store",
        headers: UPSTREAM_HEADERS,
      });
      if (!res.ok || !res.headers.get("content-length")) {
        // Some CDN edges refuse HEAD — try a 1-byte ranged GET instead.
        res = await fetch(url, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
          headers: { ...UPSTREAM_HEADERS, Range: "bytes=0-0" },
        });
        const range = res.headers.get("content-range"); // bytes 0-0/12345
        const total = range?.split("/")?.[1];
        const n = total ? Number(total) : Number(res.headers.get("content-length"));
        return Number.isFinite(n) && n > 0 ? n : null;
      }
      const n = Number(res.headers.get("content-length"));
      return Number.isFinite(n) && n > 0 ? n : null;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function resolveTweet(tweetId: string): Promise<ResolvedTweet> {
  const url = `https://cdn.syndication.twimg.com/tweet-result?id=${encodeURIComponent(
    tweetId,
  )}&lang=en&token=${encodeURIComponent(syndicationToken(tweetId))}`;

  let res: Response;
  try {
    res = await fetchWithTimeout(url, {}, 10_000);
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ResolveError("timeout", "The upstream service took too long to respond.");
    }
    throw new ResolveError("upstream_error", "Could not reach the upstream service.");
  }

  if (res.status === 429) {
    throw new ResolveError("rate_limited", "The upstream service is rate limiting us right now.");
  }

  const text = await res.text();
  let data: SyndicationTweet | null = null;
  try {
    data = JSON.parse(text) as SyndicationTweet;
  } catch {
    // HTML wall / dog page ⇒ the post does not exist or is not public.
    throw new ResolveError(
      "not_found",
      "We could not find that post. It may be deleted, private, or age-restricted.",
    );
  }

  if (data.__typename === "TweetTombstone" || data.tombstone) {
    throw new ResolveError(
      "unauthorized",
      "This post is protected, deleted, or age-restricted — only public posts can be resolved.",
    );
  }
  if (!data || !data.id_str) {
    throw new ResolveError(
      "not_found",
      "We could not find that post. Double-check the link and try again.",
    );
  }

  const medias = (data.mediaDetails ?? []).filter(
    (m) => m.type === "video" || m.type === "animated_gif",
  );

  if (medias.length === 0) {
    throw new ResolveError(
      "no_video",
      "That post has no video. Text-only and photo-only posts can't be downloaded as MP4 — look for a native video or GIF.",
    );
  }

  const videoMedia: VideoMedia[] = medias.slice(0, 4).map((m, index) => {
    const mp4s = (m.video_info?.variants ?? [])
      .filter((v) => v.content_type === "video/mp4" && v.url)
      .map((v) => {
        const dims = dimsFromUrl(v.url!);
        const height = dims.height ?? (m.original_info?.height ?? null);
        const width = dims.width ?? (m.original_info?.width ?? null);
        return {
          url: v.url!,
          bitrate: typeof v.bitrate === "number" ? v.bitrate : null,
          width,
          height,
        };
      })
      // highest quality first; de-duplicate by height keeping the highest bitrate
      .sort((a, b) => (b.height ?? 0) - (a.height ?? 0) || (b.bitrate ?? 0) - (a.bitrate ?? 0));

    const seen = new Set<number>();
    const deduped = mp4s.filter((v) => {
      const key = v.height ?? v.bitrate ?? 0;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const variants: Variant[] = deduped.map((v) => ({
      label: labelForHeight(v.height, v.bitrate),
      url: v.url,
      bitrate: v.bitrate,
      width: v.width,
      height: v.height,
      bytes: null,
    }));

    const ratio = m.video_info?.aspect_ratio;
    return {
      index,
      type: (m.type as "video" | "animated_gif") ?? "video",
      thumbnail: m.media_url_https ?? null,
      width: m.original_info?.width ?? null,
      height: m.original_info?.height ?? null,
      aspectRatio: Array.isArray(ratio) && ratio.length === 2 ? [ratio[0], ratio[1]] : null,
      durationMs: m.video_info?.duration_millis ?? null,
      variants,
    };
  });

  // Probe sizes without blocking the core response for too long.
  await Promise.all(
    videoMedia.flatMap((media) =>
      media.variants.map(async (variant) => {
        variant.bytes = await probeContentLength(variant.url);
      }),
    ),
  );

  return {
    id: data.id_str,
    text: (data.text ?? "").trim(),
    createdAt: data.created_at ?? null,
    lang: data.lang ?? null,
    favoriteCount: data.favorite_count ?? 0,
    conversationCount: data.conversation_count ?? 0,
    isPossiblySensitive: Boolean(data.possibly_sensitive),
    author: {
      name: data.user?.name ?? "Unknown author",
      screenName: data.user?.screen_name ?? "unknown",
      avatar: data.user?.profile_image_url_https ?? null,
      verified: Boolean(data.user?.is_blue_verified || data.user?.verified),
    },
    media: videoMedia,
  };
}

/** Guard used by the download proxy — only Twitter/X CDN hosts are allowed. */
export function isAllowedMediaUrl(raw: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  const host = parsed.hostname.toLowerCase();
  return host === "video.twimg.com" || host.endsWith(".twimg.com");
}

export function formatBytes(bytes: number | null): string | null {
  if (bytes == null || !Number.isFinite(bytes)) return null;
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function formatDuration(ms: number | null): string | null {
  if (ms == null || !Number.isFinite(ms)) return null;
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
