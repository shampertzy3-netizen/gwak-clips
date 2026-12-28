"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Clock,
  Eye,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { ClipCard } from "./clip-card";
import { ClipPreview } from "./clip-preview";
import {
  FILTER_TABS,
  formatDuration,
  formatTimecode,
  scoreAccent,
  type ClipDTO,
  type FilterTabId,
  type GenerationResult,
} from "@/lib/types";

type SortId = "score" | "time" | "length";

export function ClipDashboard({
  result,
  onReset,
  onClipUpdated,
}: {
  result: GenerationResult;
  onReset: () => void;
  onClipUpdated: (clip: ClipDTO) => void;
}) {
  const [clips, setClips] = useState<ClipDTO[]>(result.clips);
  const [filter, setFilter] = useState<FilterTabId>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortId>("score");
  const [detail, setDetail] = useState<ClipDTO | null>(null);
  const [bulkState, setBulkState] = useState<"idle" | "working" | "done">("idle");

  useEffect(() => {
    setClips(result.clips);
  }, [result]);

  const counts = useMemo(() => {
    const base: Record<FilterTabId, number> = {
      all: clips.length,
      viral: clips.filter((c) => c.viralityScore >= 90).length,
      short: clips.filter((c) => c.endSec - c.startSec < 30).length,
      story: clips.filter((c) => c.tags.includes("storytelling")).length,
    };
    return base;
  }, [clips]);

  const visible = useMemo(() => {
    let list = [...clips];
    if (filter === "viral") list = list.filter((c) => c.viralityScore >= 90);
    if (filter === "short") list = list.filter((c) => c.endSec - c.startSec < 30);
    if (filter === "story")
      list = list.filter(
        (c) => c.tags.includes("storytelling") || c.tags.includes("emotional"),
      );
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.hook.toLowerCase().includes(q) ||
          c.tags.join(" ").includes(q),
      );
    }
    if (sort === "score") list.sort((a, b) => b.viralityScore - a.viralityScore);
    if (sort === "time") list.sort((a, b) => a.startSec - b.startSec);
    if (sort === "length")
      list.sort((a, b) => a.endSec - a.startSec - (b.endSec - b.startSec));
    return list;
  }, [clips, filter, query, sort]);

  function updateClip(next: ClipDTO) {
    setClips((prev) => prev.map((c) => (c.id === next.id ? next : c)));
    onClipUpdated(next);
  }

  async function exportAll() {
    setBulkState("working");
    await Promise.all(
      clips.slice(0, 3).map((clip) =>
        fetch(`/api/clips/${clip.id}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "export" }),
        }).catch(() => null),
      ),
    );
    setBulkState("done");
    window.setTimeout(() => setBulkState("idle"), 3000);
  }

  return (
    <section id="dashboard" className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-400/25 bg-mint-400/10 px-3 py-1 text-[11px] font-bold tracking-wide text-mint-300 uppercase">
          <Sparkles className="h-3 w-3" /> Clip pack ready
        </span>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Your clipping dashboard
        </h2>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={exportAll}
            disabled={bulkState !== "idle"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-viral-600 to-viral-400 px-3.5 py-2 text-[13px] font-semibold text-white transition hover:brightness-110 disabled:opacity-70"
          >
            {bulkState === "working" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Rendering pack…
              </>
            ) : bulkState === "done" ? (
              <>
                <Check className="h-3.5 w-3.5" /> Top 3 exported
              </>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5" /> Export all
              </>
            )}
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3.5 py-2 text-[13px] font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" /> New video
          </button>
        </div>
      </div>

      {/* Source video metadata */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-zinc-800 bg-ink-2/70 p-4 sm:p-5">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="relative w-full shrink-0 overflow-hidden rounded-xl border border-zinc-800 sm:w-56">
            <div className="aspect-video w-full bg-linear-to-br from-viral-800/50 to-black">
              {result.job.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.job.thumbnailUrl}
                  alt={result.job.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : null}
            </div>
            <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              {formatDuration(result.job.durationSec)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg leading-snug font-semibold text-white sm:text-xl">
              {result.job.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-zinc-500" />
                {result.job.channel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-zinc-500" />
                {result.job.viewsLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                {result.job.publishedLabel}
              </span>
              <a
                href={result.job.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-viral-300 transition hover:text-viral-200"
              >
                Open on YouTube <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="Clips found" value={`${result.job.clipCount}`} />
              <Stat
                label="Avg virality"
                value={`${result.job.avgScore}`}
                accent={scoreAccent(result.job.avgScore).text}
              />
              <Stat
                label="Top score"
                value={`${result.job.topScore}`}
                accent={scoreAccent(result.job.topScore).text}
              />
              <Stat label="Bounty pool" value={`$${clips.reduce((a, c) => a + c.whopBounty, 0)}`} accent="text-mint-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="scrollbar-none flex flex-1 gap-1.5 overflow-x-auto pb-1">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-[12.5px] font-semibold transition ${
                  active
                    ? "border-viral-500/50 bg-viral-500/12 text-viral-200 ring-1 ring-viral-500/25"
                    : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                <Filter className="h-3.5 w-3.5 opacity-70" />
                {tab.label}
                <span className="rounded bg-black/50 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hooks, titles, tags…"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 py-2 pl-8 pr-3 text-[12.5px] text-white outline-none transition placeholder:text-zinc-600 focus:border-viral-500/50"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortId)}
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-2.5 py-2 text-[12.5px] font-medium text-zinc-300 outline-none transition focus:border-viral-500/50"
          >
            <option value="score">Sort: Virality</option>
            <option value="time">Sort: Timestamp</option>
            <option value="length">Sort: Length</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-ink-2/40 p-12 text-center">
          <p className="font-display text-base font-semibold text-zinc-300">
            No clips match this filter
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Try a different tab or clear your search.
          </p>
          <button
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="mt-4 rounded-lg border border-zinc-700 px-3.5 py-2 text-[13px] font-semibold text-zinc-200 transition hover:border-viral-500/50"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((clip, i) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              index={i}
              onUpdated={updateClip}
              onOpenDetail={() => setDetail(clip)}
            />
          ))}
        </div>
      )}

      {detail && (
        <ClipDetailModal clip={detail} onClose={() => setDetail(null)} />
      )}
    </section>
  );
}

function Stat({
  label,
  value,
  accent = "text-white",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-black/40 px-3 py-2">
      <p className="text-[10px] font-medium tracking-wide text-zinc-500 uppercase">
        {label}
      </p>
      <p className={`mt-0.5 font-display text-base font-bold tabular-nums ${accent}`}>
        {value}
      </p>
    </div>
  );
}

function ClipDetailModal({
  clip,
  onClose,
}: {
  clip: ClipDTO;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const accent = scoreAccent(clip.viralityScore);
  const max = Math.max(...clip.retentionCurve, 1);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-4xl animate-rise flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-ink-2 shadow-2xl sm:flex-row">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-20 rounded-lg bg-black/60 p-1.5 text-zinc-400 transition hover:text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="w-full shrink-0 border-b border-zinc-800 bg-black/40 p-5 sm:w-[42%] sm:border-r sm:border-b-0">
          <div className="mx-auto max-w-[240px]">
            <ClipPreview clip={clip} playing={playing} onToggle={() => setPlaying((p) => !p)} />
          </div>
          <div className="mt-4 space-y-1.5 text-center">
            <p className={`font-display text-2xl font-bold tabular-nums ${accent.text}`}>
              {clip.viralityScore}
              <span className="text-sm text-zinc-500">/100</span>
            </p>
            <p className="text-xs text-zinc-400">
              {clip.viralityLabel} · {clip.estimatedViews} projected views
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-1 overflow-y-auto p-5 sm:p-6">
          <h3 className="pr-8 font-display text-xl leading-snug font-semibold text-white">
            {clip.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{clip.hook}</p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Start" value={formatTimecode(clip.startSec)} />
            <Stat label="End" value={formatTimecode(clip.endSec)} />
            <Stat label="Length" value={`${clip.endSec - clip.startSec}s`} />
            <Stat label="Bounty" value={`$${clip.whopBounty}`} accent="text-mint-300" />
          </div>

          <div className="mt-5">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
              <BarChart3 className="h-3.5 w-3.5" /> Predicted retention curve
            </p>
            <div className="flex h-24 items-end gap-[3px] rounded-lg border border-zinc-800 bg-black/40 p-2">
              {clip.retentionCurve.map((point, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${accent.bar}`}
                  style={{
                    height: `${(point / max) * 100}%`,
                    opacity: i % 2 === 0 ? 1 : 0.7,
                  }}
                  title={`${point}% at ${i * 0.5}s`}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
              Transcript
            </p>
            <blockquote className="rounded-lg border border-zinc-800 bg-black/40 p-3 text-sm leading-relaxed text-zinc-300 italic">
              “{clip.transcript}”
            </blockquote>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
              Hook analysis
            </p>
            <div className="flex flex-wrap gap-1.5">
              {clip.hookTypes.map((type) => (
                <span
                  key={type}
                  className="rounded-md border border-viral-500/30 bg-viral-500/10 px-2 py-1 text-[11px] font-semibold text-viral-200"
                >
                  {type}
                </span>
              ))}
              {clip.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-zinc-700 bg-zinc-800/50 px-2 py-1 text-[11px] font-medium text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
