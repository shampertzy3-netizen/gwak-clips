import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** A single "generation" run: one source YouTube video -> many clips. */
export const clipJobs = pgTable(
  "clip_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceUrl: text("source_url").notNull(),
    videoId: text("video_id").notNull(),
    title: text("title").notNull(),
    channel: text("channel").notNull(),
    durationSec: integer("duration_sec").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    viewsLabel: text("views_label").notNull().default("1.2M views"),
    publishedLabel: text("published_label").notNull().default("2 weeks ago"),
    topic: text("topic").notNull().default("Business"),
    clipCount: integer("clip_count").notNull().default(0),
    avgScore: integer("avg_score").notNull().default(0),
    topScore: integer("top_score").notNull().default(0),
    status: text("status").notNull().default("complete"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("clip_jobs_created_at_idx").on(table.createdAt)],
);

/** A generated vertical clip. */
export const clips = pgTable(
  "clips",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => clipJobs.id, { onDelete: "cascade" }),
    rank: integer("rank").notNull(),
    title: text("title").notNull(),
    hook: text("hook").notNull(),
    transcript: text("transcript").notNull().default(""),
    startSec: integer("start_sec").notNull(),
    endSec: integer("end_sec").notNull(),
    viralityScore: integer("virality_score").notNull(),
    viralityLabel: text("virality_label").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    captionStyle: text("caption_style").notNull().default("hormozi"),
    aspectRatio: text("aspect_ratio").notNull().default("9:16"),
    captionLines: jsonb("caption_lines").$type<string[]>().notNull().default([]),
    retentionCurve: jsonb("retention_curve").$type<number[]>().notNull().default([]),
    estimatedViews: text("estimated_views").notNull().default("1.4M"),
    hookTypes: jsonb("hook_types").$type<string[]>().notNull().default([]),
    whopBounty: integer("whop_bounty").notNull().default(0),
    exportsCount: integer("exports_count").notNull().default(0),
    downloadsCount: integer("downloads_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("clips_job_id_idx").on(table.jobId)],
);

/** Export / download / link-copy audit trail. */
export const clipEvents = pgTable(
  "clip_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clipId: uuid("clip_id")
      .notNull()
      .references(() => clips.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    aspectRatio: text("aspect_ratio").notNull().default("9:16"),
    captionStyle: text("caption_style").notNull().default("hormozi"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("clip_events_created_at_idx").on(table.createdAt)],
);

/** Whop clipper leaderboard. */
export const leaderboardEntries = pgTable("leaderboard_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  handle: text("handle").notNull().unique(),
  displayName: text("display_name").notNull(),
  crew: text("crew").notNull().default("GwakMula Elite"),
  clipsShipped: integer("clips_shipped").notNull().default(0),
  viewsLabel: text("views_label").notNull().default("0"),
  bountyEarned: integer("bounty_earned").notNull().default(0),
  tier: text("tier").notNull().default("Bronze"),
  streakDays: integer("streak_days").notNull().default(0),
  bestScore: integer("best_score").notNull().default(0),
  badges: jsonb("badges").$type<string[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Email captures from the pricing / CTA blocks. */
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  source: text("source").notNull().default("hero"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
