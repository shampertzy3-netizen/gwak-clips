export type CaptionStyleId = "hormozi" | "karaoke" | "neon" | "minimal";
export type AspectRatioId = "9:16" | "1:1" | "16:9";

export type ClipDTO = {
  id: string;
  rank: number;
  title: string;
  hook: string;
  transcript: string;
  startSec: number;
  endSec: number;
  viralityScore: number;
  viralityLabel: string;
  tags: string[];
  captionStyle: CaptionStyleId;
  aspectRatio: AspectRatioId;
  captionLines: string[];
  retentionCurve: number[];
  estimatedViews: string;
  hookTypes: string[];
  whopBounty: number;
  exportsCount: number;
  downloadsCount: number;
};

export type JobDTO = {
  id: string;
  sourceUrl: string;
  videoId: string;
  title: string;
  channel: string;
  durationSec: number;
  thumbnailUrl: string | null;
  viewsLabel: string;
  publishedLabel: string;
  topic: string;
  clipCount: number;
  avgScore: number;
  topScore: number;
  createdAt: string;
};

export type GenerationResult = {
  job: JobDTO;
  clips: ClipDTO[];
};

export type LeaderboardEntry = {
  id: string;
  handle: string;
  displayName: string;
  crew: string;
  clipsShipped: number;
  viewsLabel: string;
  bountyEarned: number;
  tier: string;
  streakDays: number;
  bestScore: number;
  badges: string[];
};

export type ActivityItem = {
  id: string;
  handle: string;
  action: string;
  detail: string;
  score: number;
  createdAt: string;
};

export const CAPTION_STYLES: {
  id: CaptionStyleId;
  label: string;
  hint: string;
}[] = [
  { id: "hormozi", label: "Hormozi Pop", hint: "Chunky words + green keyword" },
  { id: "karaoke", label: "Karaoke", hint: "Word-by-word fill" },
  { id: "neon", label: "Neon Rave", hint: "Purple glow outline" },
  { id: "minimal", label: "Clean Minimal", hint: "TikTok native" },
];

export const ASPECT_RATIOS: { id: AspectRatioId; label: string; box: string }[] =
  [
    { id: "9:16", label: "9:16", box: "aspect-[9/16]" },
    { id: "1:1", label: "1:1", box: "aspect-square" },
    { id: "16:9", label: "16:9", box: "aspect-video" },
  ];

export const FILTER_TABS = [
  { id: "all", label: "All Clips" },
  { id: "viral", label: "High Virality Score (90+)" },
  { id: "short", label: "Short (<30s)" },
  { id: "story", label: "Storytelling" },
] as const;

export type FilterTabId = (typeof FILTER_TABS)[number]["id"];

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = hours > 0 ? String(minutes).padStart(2, "0") : String(minutes);
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function scoreAccent(score: number) {
  if (score >= 90) return { text: "text-mint-300", bar: "bg-mint-400", ring: "ring-mint-400/40" };
  if (score >= 80) return { text: "text-viral-300", bar: "bg-viral-500", ring: "ring-viral-500/40" };
  if (score >= 70) return { text: "text-amber-300", bar: "bg-amber-400", ring: "ring-amber-400/40" };
  return { text: "text-zinc-300", bar: "bg-zinc-500", ring: "ring-zinc-500/40" };
}

export function formatBounty(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}
