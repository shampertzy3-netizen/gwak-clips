import { db } from "@/db";
import { clipEvents, clipJobs, clips, leaderboardEntries, leads } from "@/db/schema";
import { buildJobAndClips, parseYouTubeSource } from "@/lib/clip-engine";
import type {
  ActivityItem,
  AspectRatioId,
  CaptionStyleId,
  ClipDTO,
  GenerationResult,
  JobDTO,
  LeaderboardEntry,
} from "@/lib/types";
import { desc, eq, sql } from "drizzle-orm";

type JobRow = typeof clipJobs.$inferSelect;
type ClipRow = typeof clips.$inferSelect;

function toJobDTO(row: JobRow): JobDTO {
  return {
    id: row.id,
    sourceUrl: row.sourceUrl,
    videoId: row.videoId,
    title: row.title,
    channel: row.channel,
    durationSec: row.durationSec,
    thumbnailUrl: row.thumbnailUrl,
    viewsLabel: row.viewsLabel,
    publishedLabel: row.publishedLabel,
    topic: row.topic,
    clipCount: row.clipCount,
    avgScore: row.avgScore,
    topScore: row.topScore,
    createdAt: row.createdAt.toISOString(),
  };
}

function toClipDTO(row: ClipRow): ClipDTO {
  return {
    id: row.id,
    rank: row.rank,
    title: row.title,
    hook: row.hook,
    transcript: row.transcript,
    startSec: row.startSec,
    endSec: row.endSec,
    viralityScore: row.viralityScore,
    viralityLabel: row.viralityLabel,
    tags: row.tags ?? [],
    captionStyle: row.captionStyle as CaptionStyleId,
    aspectRatio: row.aspectRatio as AspectRatioId,
    captionLines: row.captionLines ?? [],
    retentionCurve: row.retentionCurve ?? [],
    estimatedViews: row.estimatedViews,
    hookTypes: row.hookTypes ?? [],
    whopBounty: row.whopBounty,
    exportsCount: row.exportsCount,
    downloadsCount: row.downloadsCount,
  };
}

export type GenerateOutcome =
  | { ok: true; result: GenerationResult }
  | { ok: false; error: string };

export async function createGeneration(url: string): Promise<GenerateOutcome> {
  const parsed = parseYouTubeSource(url);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error ?? "Invalid YouTube link." };
  }

  const generated = buildJobAndClips(parsed);

  const [jobRow] = await db
    .insert(clipJobs)
    .values({
      sourceUrl: generated.job.sourceUrl,
      videoId: generated.job.videoId,
      title: generated.job.title,
      channel: generated.job.channel,
      durationSec: generated.job.durationSec,
      thumbnailUrl: generated.job.thumbnailUrl,
      viewsLabel: generated.job.viewsLabel,
      publishedLabel: generated.job.publishedLabel,
      topic: generated.job.topic,
      clipCount: generated.job.clipCount,
      avgScore: generated.job.avgScore,
      topScore: generated.job.topScore,
      status: "complete",
    })
    .returning();

  const clipRows = await db
    .insert(clips)
    .values(
      generated.clips.map((clip) => ({
        jobId: jobRow.id,
        rank: clip.rank,
        title: clip.title,
        hook: clip.hook,
        transcript: clip.transcript,
        startSec: clip.startSec,
        endSec: clip.endSec,
        viralityScore: clip.viralityScore,
        viralityLabel: clip.viralityLabel,
        tags: clip.tags,
        captionStyle: clip.captionStyle,
        aspectRatio: clip.aspectRatio,
        captionLines: clip.captionLines,
        retentionCurve: clip.retentionCurve,
        estimatedViews: clip.estimatedViews,
        hookTypes: clip.hookTypes,
        whopBounty: clip.whopBounty,
      })),
    )
    .returning();

  return {
    ok: true,
    result: {
      job: toJobDTO(jobRow),
      clips: clipRows.map(toClipDTO).sort((a, b) => a.rank - b.rank),
    },
  };
}

export async function getJobWithClips(
  jobId: string,
): Promise<GenerationResult | null> {
  const [jobRow] = await db.select().from(clipJobs).where(eq(clipJobs.id, jobId));
  if (!jobRow) return null;
  const clipRows = await db
    .select()
    .from(clips)
    .where(eq(clips.jobId, jobId))
    .orderBy(clips.rank);
  return { job: toJobDTO(jobRow), clips: clipRows.map(toClipDTO) };
}

export async function listRecentJobs(limit = 5): Promise<JobDTO[]> {
  const rows = await db
    .select()
    .from(clipJobs)
    .orderBy(desc(clipJobs.createdAt))
    .limit(limit);
  return rows.map(toJobDTO);
}

export async function listLeaderboard(): Promise<LeaderboardEntry[]> {
  const rows = await db
    .select()
    .from(leaderboardEntries)
    .orderBy(desc(leaderboardEntries.bountyEarned))
    .limit(24);
  return rows.map((row) => ({
    id: row.id,
    handle: row.handle,
    displayName: row.displayName,
    crew: row.crew,
    clipsShipped: row.clipsShipped,
    viewsLabel: row.viewsLabel,
    bountyEarned: row.bountyEarned,
    tier: row.tier,
    streakDays: row.streakDays,
    bestScore: row.bestScore,
    badges: row.badges ?? [],
  }));
}

export async function listActivity(limit = 6): Promise<ActivityItem[]> {
  const rows = await db
    .select({
      id: clipEvents.id,
      kind: clipEvents.kind,
      createdAt: clipEvents.createdAt,
      clipTitle: clips.title,
      clipScore: clips.viralityScore,
      handle: sql<string>`'@' || substring(${clips.id}::text, 1, 4)`,
    })
    .from(clipEvents)
    .innerJoin(clips, eq(clips.id, clipEvents.clipId))
    .orderBy(desc(clipEvents.createdAt))
    .limit(limit);

  const jobs = await listRecentJobs(limit);

  const jobItems: ActivityItem[] = jobs.map((job) => ({
    id: job.id,
    handle: "@you",
    action: "generated a clip pack",
    detail: `${job.title.slice(0, 52)}${job.title.length > 52 ? "…" : ""}`,
    score: job.topScore,
    createdAt: job.createdAt,
  }));

  const eventItems: ActivityItem[] = rows.map((row) => ({
    id: row.id,
    handle: "@you",
    action:
      row.kind === "export"
        ? "one-click exported a clip"
        : row.kind === "download"
          ? "downloaded an HD render"
          : "copied a share link",
    detail: row.clipTitle,
    score: row.clipScore,
    createdAt: row.createdAt.toISOString(),
  }));

  return [...eventItems, ...jobItems].slice(0, limit);
}

export async function updateClipOptions(
  clipId: string,
  patch: { captionStyle?: CaptionStyleId; aspectRatio?: AspectRatioId },
): Promise<ClipDTO | null> {
  const values: Partial<ClipRow> = {};
  if (patch.captionStyle) values.captionStyle = patch.captionStyle;
  if (patch.aspectRatio) values.aspectRatio = patch.aspectRatio;
  if (Object.keys(values).length === 0) return null;

  const [row] = await db
    .update(clips)
    .set(values)
    .where(eq(clips.id, clipId))
    .returning();
  if (!row) return null;

  await db.insert(clipEvents).values({
    clipId,
    kind: "edit",
    aspectRatio: row.aspectRatio,
    captionStyle: row.captionStyle,
  });

  return toClipDTO(row);
}

export type ClipActionKind = "export" | "download" | "link";

export async function recordClipAction(
  clipId: string,
  kind: ClipActionKind,
): Promise<ClipDTO | null> {
  const [existing] = await db.select().from(clips).where(eq(clips.id, clipId));
  if (!existing) return null;

  const patch: Partial<ClipRow> =
    kind === "export"
      ? { exportsCount: existing.exportsCount + 1 }
      : kind === "download"
        ? { downloadsCount: existing.downloadsCount + 1 }
        : {};

  const [row] = Object.keys(patch).length
    ? await db.update(clips).set(patch).where(eq(clips.id, clipId)).returning()
    : [existing];

  await db.insert(clipEvents).values({
    clipId,
    kind,
    aspectRatio: row.aspectRatio,
    captionStyle: row.captionStyle,
  });

  return toClipDTO(row);
}

export async function createLead(email: string, source: string) {
  const [row] = await db
    .insert(leads)
    .values({ email, source })
    .returning({ id: leads.id });
  return row;
}
