import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { downloadLogs } from "@/db/schema";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** Anonymous, aggregate ledger stats + the latest completed downloads. */
export async function GET(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`history:${ip}`, 90);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  try {
    const [totalRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(downloadLogs);

    const recent = await db
      .select({
        id: downloadLogs.id,
        tweetId: downloadLogs.tweetId,
        authorHandle: downloadLogs.authorHandle,
        authorName: downloadLogs.authorName,
        thumbnailUrl: downloadLogs.thumbnailUrl,
        variantLabel: downloadLogs.variantLabel,
        resolution: downloadLogs.resolution,
        fileSize: downloadLogs.fileSize,
        createdAt: downloadLogs.createdAt,
      })
      .from(downloadLogs)
      .orderBy(desc(downloadLogs.createdAt))
      .limit(8);

    return NextResponse.json(
      {
        ok: true,
        total: totalRow?.count ?? 0,
        recent: recent.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        })),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (err) {
    console.error("[history] query failed", err);
    return NextResponse.json(
      { ok: false, error: "Ledger unavailable." },
      { status: 500 },
    );
  }
}
