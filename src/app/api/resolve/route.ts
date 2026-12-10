import {
  extractTweetId,
  resolveTweet,
  ResolveError,
  type ResolveErrorCode,
} from "@/lib/twitter";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const STATUS: Record<ResolveErrorCode, number> = {
  invalid_url: 400,
  not_found: 404,
  unauthorized: 403,
  no_video: 422,
  rate_limited: 429,
  upstream_error: 502,
  timeout: 504,
};

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`resolve:${ip}`, 20);
  if (!limit.allowed) {
    return Response.json(
      {
        ok: false,
        code: "rate_limited",
        error: `Too many requests. Please wait ${limit.retryAfterSeconds}s and try again.`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, code: "invalid_url", error: "Malformed request body." },
      { status: 400 },
    );
  }

  const rawUrl =
    typeof (body as { url?: unknown })?.url === "string"
      ? (body as { url: string }).url
      : "";

  const tweetId = extractTweetId(rawUrl);
  if (!tweetId) {
    return Response.json(
      {
        ok: false,
        code: "invalid_url",
        error:
          "That doesn't look like an X post link. Paste a full URL like https://x.com/username/status/123456789 — profiles, searches and spaces pages are not supported.",
      },
      { status: 400 },
    );
  }

  try {
    const tweet = await resolveTweet(tweetId);
    return Response.json(
      { ok: true, tweet },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (err) {
    if (err instanceof ResolveError) {
      return Response.json(
        { ok: false, code: err.code, error: err.message },
        { status: STATUS[err.code] ?? 502 },
      );
    }
    console.error("[resolve] unexpected error", err);
    return Response.json(
      {
        ok: false,
        code: "upstream_error",
        error: "Something went wrong while resolving that post. Please try again.",
      },
      { status: 502 },
    );
  }
}
