"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Check,
  Copy,
  Download,
  Eye,
  Flame,
  Link2,
  Loader2,
  Palette,
  Ratio,
  Sparkles,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
import { ClipPreview } from "./clip-preview";
import {
  ASPECT_RATIOS,
  CAPTION_STYLES,
  formatTimecode,
  scoreAccent,
  type AspectRatioId,
  type CaptionStyleId,
  type ClipDTO,
} from "@/lib/types";

type ActionState = "idle" | "working" | "done";

export function ClipCard({
  clip,
  index,
  onUpdated,
  onOpenDetail,
}: {
  clip: ClipDTO;
  index: number;
  onUpdated: (clip: ClipDTO) => void;
  onOpenDetail: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [local, setLocal] = useState(clip);
  const [exportState, setExportState] = useState<ActionState>("idle");
  const [downloadState, setDownloadState] = useState<ActionState>("idle");
  const [linkState, setLinkState] = useState<ActionState>("idle");
  const [shareUrl, setShareUrl] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => setLocal(clip), [clip]);

  const accent = scoreAccent(local.viralityScore);
  const durationSec = local.endSec - local.startSec;

  async function patch(next: {
    captionStyle?: CaptionStyleId;
    aspectRatio?: AspectRatioId;
  }) {
    const optimistic = { ...local, ...next };
    setLocal(optimistic);
    try {
      const res = await fetch(`/api/clips/${clip.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = (await res.json()) as { ok?: boolean; clip?: ClipDTO };
      if (data.ok && data.clip) {
        setLocal(data.clip);
        onUpdated(data.clip);
      }
    } catch {
      /* keep optimistic value */
    }
  }

  async function runAction(kind: "export" | "download" | "link") {
    const setState =
      kind === "export"
        ? setExportState
        : kind === "download"
          ? setDownloadState
          : setLinkState;
    setState("working");
    try {
      const res = await fetch(`/api/clips/${clip.id}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        clip?: ClipDTO;
        shareUrl?: string;
      };
      if (data.clip) {
        setLocal(data.clip);
        onUpdated(data.clip);
      }
      if (kind === "link" && data.shareUrl) {
        setShareUrl(data.shareUrl);
        try {
          await navigator.clipboard.writeText(data.shareUrl);
        } catch {
          /* clipboard blocked — still surface the link */
        }
      }
      if (kind === "download") {
        downloadManifest(local);
      }
    } catch {
      /* noop */
    }
    setState("done");
    window.setTimeout(() => setState("idle"), 2600);
  }

  function downloadManifest(target: ClipDTO) {
    const manifest = {
      product: "GwakMula.yt",
      clipId: target.id,
      title: target.title,
      timecode: `${formatTimecode(target.startSec)} - ${formatTimecode(target.endSec)}`,
      viralityScore: target.viralityScore,
      captionStyle: target.captionStyle,
      aspectRatio: target.aspectRatio,
      captions: target.captionLines,
      transcript: target.transcript,
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gwakmula-clip-${target.rank}-${target.viralityScore}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setPlaying(true)}
      onMouseLeave={() => setPlaying(false)}
      style={{ animationDelay: `${index * 55}ms` }}
      className="group relative flex animate-rise flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-ink-2/80 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-viral-500/40 hover:shadow-[0_18px_60px_-24px_rgba(139,92,246,0.7)]"
    >
      <ClipPreview clip={local} playing={playing} onToggle={() => setPlaying((p) => !p)} />

      {/* Score row */}
      <div className="mt-3 flex items-center gap-2">
        <div
          className={`flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/60 px-2 py-1 ${accent.ring} ring-1`}
        >
          <Flame className="h-3.5 w-3.5 text-orange-400" />
          <span className={`text-[13px] font-bold tabular-nums ${accent.text}`}>
            {local.viralityScore}/100
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full rounded-full ${accent.bar} transition-all duration-700`}
              style={{ width: `${local.viralityScore}%` }}
            />
          </div>
          <p className="mt-1 truncate text-[10px] font-medium tracking-wide text-zinc-500">
            Virality Score · {local.viralityLabel}
          </p>
        </div>
      </div>

      {/* Title + hook */}
      <button
        onClick={onOpenDetail}
        title="Open clip analysis"
        className="mt-3 block w-full text-left font-display text-[15px] leading-snug font-semibold text-white transition hover:text-viral-200"
      >
        {local.title}
      </button>
      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{local.hook}</p>

      {/* Meta */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1 font-mono text-viral-300">
          <Timer className="h-3 w-3" />
          {formatTimecode(local.startSec)} – {formatTimecode(local.endSec)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3 w-3" />
          {local.estimatedViews} est.
        </span>
        <span className="inline-flex items-center gap-1">
          <TrendingUp className="h-3 w-3" />
          {durationSec}s
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {local.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-zinc-700/70 bg-zinc-800/40 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400"
          >
            {tag}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 rounded-md border border-mint-400/25 bg-mint-400/8 px-1.5 py-0.5 text-[10px] font-semibold text-mint-300">
          <BadgeCheck className="h-3 w-3" />${local.whopBounty} bounty
        </span>
      </div>

      {/* Quick edit */}
      <button
        onClick={() => setPanelOpen((v) => !v)}
        className="mt-3 flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-2.5 py-2 text-[11px] font-semibold text-zinc-400 transition hover:border-viral-500/40 hover:text-white"
      >
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-viral-400" />
          Quick edit · {CAPTION_STYLES.find((c) => c.id === local.captionStyle)?.label}
        </span>
        <span className="text-zinc-600">{panelOpen ? "−" : "+"}</span>
      </button>

      {panelOpen && (
        <div className="mt-2 space-y-3 rounded-lg border border-zinc-800 bg-black/40 p-2.5">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
              <Palette className="h-3 w-3" /> Caption style
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CAPTION_STYLES.map((style) => (
                <button
                  key={style.id}
                  onClick={() => patch({ captionStyle: style.id })}
                  className={`rounded-md border px-2 py-1.5 text-[10.5px] font-semibold transition ${
                    local.captionStyle === style.id
                      ? "border-viral-500/60 bg-viral-500/15 text-viral-200"
                      : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                  title={style.hint}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
              <Ratio className="h-3 w-3" /> Aspect ratio
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.id}
                  onClick={() => patch({ aspectRatio: ratio.id })}
                  className={`rounded-md border px-2 py-1.5 text-[10.5px] font-semibold transition ${
                    local.aspectRatio === ratio.id
                      ? "border-mint-400/50 bg-mint-400/12 text-mint-300"
                      : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[10px] leading-relaxed text-zinc-600">
            Hook types detected: {local.hookTypes.join(" · ")}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 grid grid-cols-[1.4fr_1fr] gap-1.5">
        <ActionButton
          state={exportState}
          onClick={() => runAction("export")}
          primary
          icon={<Zap className="h-3.5 w-3.5" />}
          label="One-Click Export"
          workingLabel="Rendering 4K…"
          doneLabel="Exported to Whop"
        />
        <ActionButton
          state={downloadState}
          onClick={() => runAction("download")}
          icon={<Download className="h-3.5 w-3.5" />}
          label="Download HD"
          workingLabel="Preparing…"
          doneLabel="Saved ✓"
        />
      </div>

      <button
        onClick={() => runAction("link")}
        className="mt-1.5 flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/40 py-2 text-[11.5px] font-semibold text-zinc-300 transition hover:border-viral-500/40 hover:text-white"
      >
        {linkState === "done" ? (
          <>
            <Check className="h-3.5 w-3.5 text-mint-400" />
            {shareUrl ? "Link copied!" : "Copied"}
          </>
        ) : linkState === "working" ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Copying…
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" /> Copy Clip Link
          </>
        )}
      </button>

      {linkState === "done" && shareUrl && (
        <p className="mt-1 flex items-center gap-1 truncate rounded-md border border-zinc-800 bg-black/40 px-2 py-1 font-mono text-[10px] text-zinc-500">
          <Link2 className="h-3 w-3 shrink-0" />
          {shareUrl}
        </p>
      )}

      <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-600">
        <span>#{local.rank} ranked clip</span>
        <span>
          {local.exportsCount} exports · {local.downloadsCount} downloads
        </span>
      </div>
    </div>
  );
}

function ActionButton({
  state,
  onClick,
  icon,
  label,
  workingLabel,
  doneLabel,
  primary = false,
}: {
  state: ActionState;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  workingLabel: string;
  doneLabel: string;
  primary?: boolean;
}) {
  const base =
    "relative flex items-center justify-center gap-1.5 overflow-hidden rounded-lg py-2 text-[11.5px] font-semibold transition disabled:opacity-80";
  const tone = primary
    ? "bg-linear-to-r from-viral-600 to-viral-400 text-white hover:brightness-110"
    : "border border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800/60";

  return (
    <button onClick={onClick} disabled={state !== "idle"} className={`${base} ${tone}`}>
      {state === "working" && primary && (
        <span className="absolute inset-0 z-0">
          <span className="absolute inset-y-0 w-1/3 animate-shimmer bg-white/25 blur-md" />
        </span>
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {state === "working" ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : state === "done" ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          icon
        )}
        {state === "working" ? workingLabel : state === "done" ? doneLabel : label}
      </span>
    </button>
  );
}
