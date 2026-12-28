"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Clock3,
  Flame,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import { ClipDashboard } from "./clip-dashboard";
import { ClipPreview } from "./clip-preview";
import { ProcessingPanel } from "./processing-panel";
import { DEMO_CLIPS } from "@/lib/demo";
import { parseYouTubeSource, PRESETS, PROCESSING_STEPS } from "@/lib/clip-engine";
import type { ClipDTO, GenerationResult } from "@/lib/types";

const SPEED = 0.55;

type Status = "idle" | "processing" | "done";

export function Studio() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [pendingResult, setPendingResult] = useState<GenerationResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalMs = useMemo(
    () => PROCESSING_STEPS.reduce((acc, s) => acc + s.duration, 0) * SPEED,
    [],
  );

  const boundaries = useMemo(() => {
    let acc = 0;
    return PROCESSING_STEPS.map((s) => {
      const start = acc;
      acc += s.duration * SPEED;
      return { start, end: acc };
    });
  }, []);

  useEffect(() => {
    if (status !== "processing") return;
    const id = window.setInterval(() => {
      setElapsed((e) => Math.min(e + 80, totalMs + 1));
    }, 80);
    return () => window.clearInterval(id);
  }, [status, totalMs]);

  useEffect(() => {
    if (status !== "processing") return;
    if (elapsed < totalMs) return;
    if (!pendingResult) return;
    const data = pendingResult;
    setPendingResult(null);
    setResult(data);
    setStatus("done");
    window.setTimeout(() => {
      document
        .getElementById("dashboard")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }, [elapsed, totalMs, status, pendingResult]);

  const animationDone = elapsed >= totalMs;
  const activeIndex = animationDone
    ? PROCESSING_STEPS.length - 1
    : boundaries.findIndex((b) => elapsed >= b.start && elapsed < b.end);
  const safeIndex = activeIndex === -1 ? 0 : activeIndex;
  const currentBoundary = boundaries[safeIndex];
  const stepProgress = animationDone
    ? 1
    : Math.min(
        1,
        (elapsed - currentBoundary.start) /
          Math.max(1, currentBoundary.end - currentBoundary.start),
      );
  const overall = animationDone
    ? 99
    : Math.min(99, (elapsed / totalMs) * 100);

  async function handleGenerate(sourceUrl?: string) {
    const target = (sourceUrl ?? url).trim();
    const parsed = parseYouTubeSource(target);
    if (!parsed.ok) {
      setError(parsed.error ?? "Invalid link.");
      inputRef.current?.focus();
      return;
    }

    setUrl(target);
    setError(null);
    setElapsed(0);
    setPendingResult(null);
    setResult(null);
    setStatus("processing");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = (await res.json()) as GenerationResult & { error?: string };
      if (data && data.job && Array.isArray(data.clips)) {
        setPendingResult(data);
      } else {
        setStatus("idle");
        setError(data?.error ?? "Generation failed. Try another link.");
      }
    } catch {
      setStatus("idle");
      setError("Network error — please try again.");
    }
  }

  function handleReset() {
    setStatus("idle");
    setResult(null);
    setPendingResult(null);
    setElapsed(0);
    setUrl("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleClipUpdated(clip: ClipDTO) {
    setResult((prev) =>
      prev
        ? { ...prev, clips: prev.clips.map((c) => (c.id === clip.id ? clip : c)) }
        : prev,
    );
  }

  return (
    <>
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-16">
        {/* Ambient background */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
          <div className="absolute -top-40 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-viral-600/22 blur-[110px] animate-glow" />
          <div className="absolute top-24 -right-24 h-72 w-72 rounded-full bg-mint-500/10 blur-[90px]" />
          <div className="absolute -bottom-20 -left-24 h-72 w-72 rounded-full bg-fuchsia-700/12 blur-[90px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* Left: conversion zone */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-viral-500/25 bg-viral-500/8 px-3 py-1.5 text-[11.5px] font-semibold text-viral-200">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint-400" />
                </span>
                12,481 clips generated today · 100% free
              </div>

              <h1 className="mt-5 font-display text-4xl leading-[1.06] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Turn Any Long YouTube Video Into{" "}
                <span className="relative whitespace-nowrap">
                  <span className="bg-linear-to-r from-viral-300 via-viral-400 to-mint-300 bg-clip-text text-transparent text-glow">
                    10+ Viral Clips
                  </span>
                </span>{" "}
                in Seconds
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-zinc-400 sm:text-base">
                Built for Whop clippers &amp; creators. Auto-detect viral hooks,
                format to 9:16, add animated captions, and get paid.
              </p>

              {/* Interactive URL input card */}
              <div className="relative mt-7">
                <div className="pointer-events-none absolute -inset-1 rounded-3xl bg-linear-to-r from-viral-600/25 via-fuchsia-600/10 to-mint-500/20 opacity-70 blur-xl" />
                <div className="relative rounded-2xl border border-zinc-800/90 bg-ink-2/85 p-4 backdrop-blur-xl sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="yt-url"
                      className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase"
                    >
                      <Zap className="h-3.5 w-3.5 text-viral-400" /> Source video
                    </label>
                    <span className="rounded-md border border-zinc-800 bg-black/50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                      youtube.com
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <input
                        id="yt-url"
                        ref={inputRef}
                        value={url}
                        onChange={(e) => {
                          setUrl(e.target.value);
                          if (error) setError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleGenerate();
                        }}
                        placeholder="Paste YouTube Video Link here (e.g. https://youtube.com/watch?v=…)"
                        spellCheck={false}
                        className={`w-full rounded-xl border bg-black/60 px-3.5 py-3.5 pr-10 font-mono text-[13px] text-white outline-none transition placeholder:font-sans placeholder:text-zinc-600 focus:ring-2 ${
                          error
                            ? "border-red-500/60 focus:border-red-500/70 focus:ring-red-500/20"
                            : "border-zinc-800 focus:border-viral-500/70 focus:ring-viral-500/20"
                        }`}
                      />
                      {url && (
                        <button
                          onClick={() => setUrl("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-zinc-500 transition hover:text-zinc-200"
                        >
                          clear
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => handleGenerate()}
                      disabled={status === "processing"}
                      className="group relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-viral-600 to-viral-400 px-5 py-3.5 text-[14px] font-bold text-white shadow-[0_10px_40px_-12px_rgba(139,92,246,0.9)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <span className="absolute inset-0 -translate-x-full bg-white/25 transition-transform duration-700 group-hover:translate-x-full" />
                      <Sparkles className="relative h-4 w-4" />
                      <span className="relative">
                        {status === "processing" ? "Analyzing…" : "Find Viral Clips (Free)"}
                      </span>
                    </button>
                  </div>

                  {error && (
                    <p className="mt-2.5 flex items-start gap-1.5 text-[12px] font-medium text-red-400">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {error}
                    </p>
                  )}

                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-zinc-500">
                      Try:
                    </span>
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        onClick={() => handleGenerate(preset.url)}
                        disabled={status === "processing"}
                        className="group inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-[11.5px] font-medium text-zinc-300 transition hover:border-viral-500/50 hover:bg-viral-500/10 hover:text-viral-200 disabled:opacity-60"
                      >
                        <span className="text-[13px] leading-none">{preset.emoji}</span>
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {status === "processing" && (
                    <div className="mt-4">
                      <ProcessingPanel
                        steps={PROCESSING_STEPS}
                        activeIndex={safeIndex}
                        stepProgress={stepProgress}
                        overall={overall}
                        url={url}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" /> Avg. 34s per pack
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-orange-400" /> 9:16 · 1:1 · 16:9
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-viral-400" /> 4K 60FPS render
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-mint-400" /> No credit card
                </span>
              </div>
            </div>

            {/* Right: live demo device */}
            <DemoShowcase />
          </div>
        </div>
      </section>

      {status === "done" && result && (
        <ClipDashboard
          result={result}
          onReset={handleReset}
          onClipUpdated={handleClipUpdated}
        />
      )}
    </>
  );
}

function DemoShowcase() {
  const [active, setActive] = useState(0);
  const clip = DEMO_CLIPS[active] ?? DEMO_CLIPS[0];
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % DEMO_CLIPS.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[330px] lg:max-w-none">
      <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-linear-to-br from-viral-600/20 to-mint-500/10 blur-3xl animate-glow" />

      <div className="relative rounded-[2rem] border border-zinc-800 bg-ink-2/80 p-3 backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-400/25 bg-mint-400/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-mint-300 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-400 animate-pulse" />
            live preview
          </span>
          <span className="font-mono text-[10px] text-zinc-500">render 4K60</span>
        </div>

        <div className="mx-auto max-w-[240px]">
          <ClipPreview clip={clip} playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </div>

        <div className="mt-3 px-1">
          <p className="truncate font-display text-[13px] font-semibold text-white">
            {clip.title}
          </p>
          <div className="mt-1.5 flex items-center gap-2 text-[10.5px] text-zinc-500">
            <span className="rounded bg-viral-500/12 px-1.5 py-0.5 font-semibold text-viral-300">
              {clip.estimatedViews} est. views
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Play className="h-3 w-3" /> {clip.exportsCount.toLocaleString()} clippers used it
            </span>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 px-1">
          {DEMO_CLIPS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActive(i)}
              className={`h-1 flex-1 rounded-full transition-all ${
                i === active ? "bg-viral-500" : "bg-zinc-800 hover:bg-zinc-700"
              }`}
              aria-label={`Preview clip ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Floating badges */}
      <div className="absolute -left-4 top-24 hidden animate-float rounded-xl border border-zinc-800 bg-ink-2/95 px-3 py-2 shadow-xl backdrop-blur lg:block">
        <p className="text-[10px] font-medium text-zinc-500">Hook detected</p>
        <p className="font-display text-sm font-bold text-mint-300">+18.4dB spike</p>
      </div>
      <div className="absolute -right-3 bottom-24 hidden animate-float-slow rounded-xl border border-zinc-800 bg-ink-2/95 px-3 py-2 shadow-xl backdrop-blur lg:block">
        <p className="text-[10px] font-medium text-zinc-500">Whop bounty</p>
        <p className="font-display text-sm font-bold text-white">$250 queued</p>
      </div>
      <div className="absolute -right-6 top-10 hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-ink-2/95 px-3 py-1.5 text-[11px] font-semibold text-zinc-300 shadow-xl backdrop-blur xl:flex">
        9:16 auto-reframe <ArrowRight className="h-3 w-3 text-viral-400" />
      </div>
    </div>
  );
}
