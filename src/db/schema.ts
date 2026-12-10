import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  bigint,
  index,
} from "drizzle-orm/pg-core";

/**
 * Anonymous, privacy-preserving ledger of completed downloads.
 * No IPs, no user identifiers — just enough to show live activity
 * and aggregate stats on the landing page.
 */
export const downloadLogs = pgTable(
  "download_logs",
  {
    id: serial("id").primaryKey(),
    tweetId: text("tweet_id").notNull(),
    authorHandle: text("author_handle").notNull(),
    authorName: text("author_name").notNull(),
    authorAvatar: text("author_avatar"),
    tweetText: text("tweet_text"),
    thumbnailUrl: text("thumbnail_url"),
    variantLabel: text("variant_label").notNull(),
    resolution: text("resolution"),
    bitrate: integer("bitrate"),
    fileSize: bigint("file_size", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("download_logs_created_at_idx").on(table.createdAt)],
);

export type DownloadLog = typeof downloadLogs.$inferSelect;
