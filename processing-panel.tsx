"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Cpu, Loader2, Terminal } from "lucide-react";

const LOG_LINES = [
  "resolving source stream → 1080p60 / opus 160kbps",
  "whisper-large-v3 transcript · 78 languages detected (en, primary)",
  "segmenting 1,482 candidate windows (2s stride)",
  "hook-strength model v4.2 → attention over 38 features",
  "energy spike found @ 12:45 (+18.4dB)",
  "emotion classifier: excitement 0.91 · curiosity 0.84",
  "face-lock acquired · speaker 1 · confidence 0.97",
  "smart-crop 16:9 → 9:16 · subject centred at 0.42x",
  "word-level caption timing · 4 keyword styles queued",
  "upscale pass → 4K60 · denoise + sharpen 0.35",
  "virality rank + Whop bounty assignment complete",
];

export function ProcessingPanel({
  steps,
  activeIndex,
  stepProgress,
  overall,
  url,
}: {
  steps: readonly { id: string; label: string; detail: string; duration: number }[];
  activeIndex: number;
  stepProgress: number;
  overall: number;
  url: string;
}) {
  const [logs, setLogs] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const count = Math.max(1, Math.ceil((overall / 100) * LOG_LINES.length));
    setLogs(LOG_LINES.slice(0, count));
  }, [overall]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-viral-500/25 bg-ink-2/90 p-4 sm:p-5">
      <div className="pointer-events-none absolute -top-24 left-1/4 h-48 w-72 rounded-full bg-viral-500/25 blur-3xl animate-glow" />

      <div className="relative flex flex-wrap items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-viral-500/30 bg-viral-500/10 text-viral-300">
          <Cpu className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-white">
            GwakMula AI Engine <span className="text-zinc-500">v4.2</span>
          </p>
          <p className="truncate font-mono text-[11px] text-zinc-500">{url}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {overall >= 99 && (
            <span className="rounded-md border border-zinc-800 bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
              finalizing render…
            </span>
          )}
          <Loader2 className="h-4 w-4 animate-spin text-viral-400" />
          <span className="font-display text-lg font-bold tabular-nums text-white">
            {Math.round(overall)}%
          </span>
        </div>
      </div>

      <div className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div className="relative h-full rounded-full bg-linear-to-r from-viral-600 to-mint-400 transition-all duration-200">
          <span className="absolute inset-y-0 w-1/3 animate-shimmer bg-white/40 blur-sm" />
        </div>
      </div>

      <ol className="relative mt-4 space-y-2.5">
        {steps.map((step, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <li
              key={step.id}
              className={`flex items-start gap-3 rounded-xl border p-2.5 transition-all duration-300 ${
                active
                  ? "border-viral-500/40 bg-viral-500/8"
                  : done
                    ? "border-mint-400/20 bg-mint-400/5"
                    : "border-zinc-800/70 bg-zinc-900/30 opacity-55"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                  done
                    ? "border-mint-400/40 bg-mint-400/15 text-mint-300"
                    : active
                      ? "border-viral-500/50 bg-viral-500/20 text-viral-200"
                      : "border-zinc-700 bg-zinc-800/60 text-zinc-600"
                }`}
              >
                {done ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : active ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  i + 1
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-[12.5px] leading-snug font-semibold ${
                    done ? "text-zinc-300" : active ? "text-white" : "text-zinc-500"
                  }`}
                >
                  {step.label}
                </p>
                {active && (
                  <>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{step.detail}</p>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-viral-500 transition-all duration-150"
                        style={{ width: `${stepProgress * 100}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
              {done && (
                <span className="shrink-0 rounded-md border border-mint-400/25 bg-mint-400/10 px-1.5 py-0.5 text-[10px] font-bold text-mint-300">
                  DONE
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="relative mt-4 rounded-xl border border-zinc-800 bg-black/70 p-3">
        <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
          <Terminal className="h-3 w-3" /> engine log
        </p>
        <div
          ref={logRef}
          className="h-20 overflow-y-auto font-mono text-[10.5px] leading-relaxed text-mint-300/80"
        >
          {logs.map((line, i) => (
            <p key={i} className="animate-rise">
              <span className="text-zinc-600">$</span> {line}
            </p>
          ))}
          <p className="text-viral-400">
            <span className="animate-ticker inline-block">▌</span>
          </p>
        </div>
      </div>
    </div>
  );
}
