"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Flame, Pause, Play, Volume2 } from "lucide-react";
import {
  ASPECT_RATIOS,
  scoreAccent,
  type CaptionStyleId,
  type ClipDTO,
} from "@/lib/types";

const GRADIENTS = [
  "from-viral-700/70 via-fuchsia-800/40 to-black",
  "from-indigo-800/70 via-viral-900/40 to-black",
  "from-emerald-800/60 via-teal-900/40 to-black",
  "from-rose-800/60 via-orange-900/40 to-black",
  "from-sky-800/60 via-viral-900/45 to-black",
  "from-amber-800/55 via-rose-900/40 to-black",
];

function hashOf(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

export function ClipPreview({
  clip,
  playing,
  onToggle,
  compact = false,
}: {
  clip: ClipDTO;
  playing: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  const [lineIndex, setLineIndex] = useState(0);
  const [wordProgress, setWordProgress] = useState(0);
  const [tick, setTick] = useState(0);
  const lines = clip.captionLines.length ? clip.captionLines : ["VIRAL HOOK"];
  const gradient = GRADIENTS[hashOf(clip.id) % GRADIENTS.length];
  const box =
    ASPECT_RATIOS.find((a) => a.id === clip.aspectRatio)?.box ?? "aspect-[9/16]";
  const accent = scoreAccent(clip.viralityScore);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setTick((t) => t + 1);
    }, 90);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const words = lines[lineIndex]?.split(" ").length ?? 2;
    if (wordProgress >= words) {
      setWordProgress(0);
      setLineIndex((i) => (i + 1) % lines.length);
    }
  }, [tick, playing, lines, lineIndex, wordProgress]);

  useEffect(() => {
    if (playing) setWordProgress((w) => w + 1);
  }, [tick, playing]);

  const currentLine = lines[lineIndex] ?? "";
  const words = currentLine.split(" ");

  const bars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        h: 18 + ((hashOf(clip.id + i) % 70) + (playing ? 22 : 0)),
        d: (i % 7) * 0.09,
      })),
    [clip.id, playing],
  );

  return (
    <div
      className={`group/preview relative w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-black ${box}`}
    >
      {/* Moving backdrop */}
      <div className={`absolute inset-0 bg-linear-to-br ${gradient} transition-all duration-700`} />
      <div className="absolute inset-0 dot-bg opacity-25" />
      <div
        className="absolute -inset-x-6 top-0 h-16 bg-linear-to-b from-white/25 to-transparent animate-scan"
        style={{ backdropFilter: "blur(2px)" }}
      />

      {/* Faux subject silhouette */}
      <div className="absolute inset-0 flex items-end justify-center">
        <div className="h-[46%] w-[52%] rounded-t-[45%] bg-black/45 blur-[1px]" />
      </div>

      {/* Score badge */}
      <div className="absolute left-2.5 top-2.5 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 backdrop-blur-md">
        <Flame className="h-3 w-3 text-orange-400" />
        <span
          className={`text-[11px] font-bold tabular-nums ${accent.text}`}
        >
          {clip.viralityScore}/100
        </span>
        <span className="hidden text-[10px] font-medium text-zinc-400 sm:inline">
          {clip.viralityLabel}
        </span>
      </div>

      {/* Sound chip */}
      <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1 rounded-full border border-white/10 bg-black/70 px-2 py-1 backdrop-blur-md">
        <Volume2 className="h-3 w-3 text-zinc-300" />
        <span className="text-[10px] font-semibold text-zinc-300">SFX</span>
      </div>

      {/* Center play button */}
      <button
        onClick={onToggle}
        aria-label={playing ? "Pause preview" : "Play preview"}
        className="absolute inset-0 z-10 flex items-center justify-center"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute h-16 w-16 rounded-full bg-viral-500/25 animate-glow" />
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/95 text-ink shadow-xl transition-transform duration-300 group-hover/preview:scale-110">
            {playing ? (
              <Pause className="h-4.5 w-4.5" strokeWidth={2.6} />
            ) : (
              <Play className="ml-0.5 h-4.5 w-4.5" strokeWidth={2.6} />
            )}
          </span>
        </span>
      </button>

      {/* Captions overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-4">
        <div className="flex min-h-[44px] w-full items-center justify-center text-center">
          <CaptionText
            style={clip.captionStyle}
            words={words}
            activeWord={Math.min(wordProgress, words.length - 1)}
            compact={compact}
          />
        </div>

        {/* Waveform */}
        <div className="flex h-6 w-full items-end justify-center gap-[3px] overflow-hidden">
          {bars.map((b, i) => (
            <span
              key={i}
              className={`w-[3px] origin-bottom rounded-sm transition-all ${
                i < 5 ? "bg-viral-400" : "bg-white/25"
              } ${playing ? "animate-bar" : ""}`}
              style={{ height: `${b.h * 0.22}px`, animationDelay: `${b.d}s` }}
            />
          ))}
        </div>

        {/* Progress */}
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full ${accent.bar} transition-all duration-200`}
            style={{
              width: `${((lineIndex + 1) / lines.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Aspect label */}
      <div className="absolute bottom-2.5 right-2.5 z-30 rounded border border-white/10 bg-black/60 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-zinc-300 backdrop-blur">
        {clip.aspectRatio}
      </div>
    </div>
  );
}

function CaptionText({
  style,
  words,
  activeWord,
  compact,
}: {
  style: CaptionStyleId;
  words: string[];
  activeWord: number;
  compact: boolean;
}) {
  const size = compact ? "text-[13px]" : "text-[15px] sm:text-base";

  if (style === "hormozi") {
    return (
      <p
        key={words.join("-")}
        className={`animate-caption-pop font-display ${size} leading-tight font-extrabold uppercase tracking-tight`}
      >
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className={
              i === activeWord
                ? "rounded bg-mint-400 px-1 text-black"
                : "text-white [text-shadow:0_2px_0_#000,0_0_12px_rgba(0,0,0,0.85)]"
            }
          >
            {w}{" "}
          </span>
        ))}
      </p>
    );
  }

  if (style === "karaoke") {
    return (
      <p
        key={words.join("-")}
        className={`animate-caption-pop font-display ${size} leading-tight font-bold uppercase`}
      >
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className={
              i <= activeWord
                ? "text-viral-300 [text-shadow:0_2px_0_#000]"
                : "text-white/25 [text-shadow:0_2px_0_#000]"
            }
          >
            {w}{" "}
          </span>
        ))}
      </p>
    );
  }

  if (style === "neon") {
    return (
      <p
        key={words.join("-")}
        className="animate-caption-pop font-display text-glow text-[13px] leading-tight font-bold uppercase text-viral-200"
      >
        {words.join(" ")}
      </p>
    );
  }

  return (
    <p
      key={words.join("-")}
      className="animate-caption-pop font-sans text-[13px] leading-snug font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]"
    >
      {words.join(" ")}
    </p>
  );
}
