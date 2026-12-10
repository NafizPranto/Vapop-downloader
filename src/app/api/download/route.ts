import { db } from "@/db";
import { downloadLogs } from "@/db/schema";
import { isAllowedMediaUrl } from "@/lib/twitter";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Download proxy. X's CDN serves the MP4s but does not send
 * `Content-Disposition: attachment`, so browsers navigate away instead of
 * saving. We stream the bytes through with attachment disposition + sanitized
 * filename, and record an anonymous entry in the ledger.
 *
 * Open-proxy protection: ONLY *.twimg.com hosts are allowed.
 */
export async function GET(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`download:${ip}`, 30);
  if (!limit.allowed) {
    return Response.json(
      { ok: false, error: `Too many downloads. Retry in ${limit.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const url = new URL(request.url);
  const mediaUrl = url.searchParams.get("url") ?? "";
  if (!isAllowedMediaUrl(mediaUrl)) {
    return Response.json({ ok: false, error: "That media URL is not allowed." }, { status: 400 });
  }

  const rawName = url.searchParams.get("name") ?? "x-video.mp4";
  const safeName =
    rawName
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "x-video.mp4";
  const filename = safeName.endsWith(".mp4") ? safeName : `${safeName}.mp4`;

  const baseHeaders = new Headers({
    "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    "Cache-Control": "no-store",
    "Content-Type": "video/mp4",
    "X-Content-Type-Options": "nosniff",
  });

  // HEAD probes (e.g. curl -I / link checkers): report headers only, never log.
  if (request.method === "HEAD") {
    try {
      const probe = await fetch(mediaUrl, {
        method: "HEAD",
        cache: "no-store",
        headers: { "User-Agent": "Googlebot" },
      });
      const len = probe.headers.get("content-length");
      if (len) baseHeaders.set("Content-Length", len);
      return new Response(null, { status: 200, headers: baseHeaders });
    } catch {
      return new Response(null, { status: 502, headers: baseHeaders });
    }
  }

  let upstream: Response;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55_000);
    upstream = await fetch(mediaUrl, {
      signal: controller.signal,
      cache: "no-store",
      headers: { "User-Agent": "Googlebot", Accept: "video/mp4,*/*" },
    });
    clearTimeout(timer);
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return Response.json(
      { ok: false, error: aborted ? "Upstream timed out. Try a lower quality." : "Could not reach the X CDN." },
      { status: 502 },
    );
  }

  if (!upstream.ok || !upstream.body) {
    return Response.json(
      { ok: false, error: `X CDN responded with HTTP ${upstream.status}. The link may have expired — re-resolve the post.` },
      { status: 502 },
    );
  }

  // Anonymous ledger entry — never blocks the download.
  const tweetId = (url.searchParams.get("tweet") ?? "").replace(/[^\d]/g, "").slice(0, 25);
  const handle = (url.searchParams.get("handle") ?? "unknown").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 30) || "unknown";
  const authorName = (url.searchParams.get("name_author") ?? handle).slice(0, 80);
  const text = (url.searchParams.get("text") ?? "").slice(0, 140);
  const thumb = url.searchParams.get("thumb") ?? "";
  const avatar = url.searchParams.get("avatar") ?? "";
  const label = (url.searchParams.get("label") ?? "MP4").slice(0, 24);
  const resolution = (url.searchParams.get("resolution") ?? "").slice(0, 16);
  const bitrate = Number(url.searchParams.get("bitrate"));
  const bytes = Number(url.searchParams.get("bytes"));
  const safeTwimg = (u: string) =>
    u.startsWith("https://") && u.includes("twimg.com") && u.length < 500 ? u : null;

  try {
    await db.insert(downloadLogs).values({
      tweetId: tweetId || "unknown",
      authorHandle: handle,
      authorName,
      authorAvatar: safeTwimg(avatar),
      tweetText: text || null,
      thumbnailUrl: safeTwimg(thumb),
      variantLabel: label,
      resolution: resolution || null,
      bitrate: Number.isFinite(bitrate) && bitrate > 0 ? Math.round(bitrate) : null,
      fileSize: Number.isFinite(bytes) && bytes > 0 ? Math.round(bytes) : null,
    });
  } catch (err) {
    // Ledger must never break downloads.
    console.warn("[download] ledger insert failed", err);
  }

  const headers = new Headers(baseHeaders);
  headers.set("Content-Type", upstream.headers.get("content-type") ?? "video/mp4");
  const len = upstream.headers.get("content-length");
  if (len) headers.set("Content-Length", len);

  return new Response(upstream.body, { status: 200, headers });
}
