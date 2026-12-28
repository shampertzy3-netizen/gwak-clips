import Link from "next/link";
import {
  BadgeDollarSign,
  Captions,
  Code2,
  Gauge,
  Gift,
  Layers,
  LineChart,
  Lock,
  MessageSquare,
  MonitorPlay,
  Rocket,
  ScanFace,
  Sparkles,
  Target,
  Wand2,
  Zap,
} from "lucide-react";
import type { ComponentType } from "react";
import { LeaderboardTable } from "./leaderboard-table";
import type { ActivityItem, LeaderboardEntry } from "@/lib/types";

/* -------------------------------------------------------------------------- */
/*  Whop Clipper Advantage                                                    */
/* -------------------------------------------------------------------------- */

const ADVANTAGES = [
  {
    icon: Target,
    emoji: "🎯",
    title: "Viral Hook Detection Engine",
    body: "Our model scores every 2-second window for curiosity gaps, pattern interrupts, emotional payoff and audio spikes — then keeps only the top 1%.",
    accent: "text-viral-300",
    border: "hover:border-viral-500/45",
  },
  {
    icon: Captions,
    emoji: "💬",
    title: "Auto-Captions with custom fonts & colors",
    body: "Word-level timing with 4 presets including Hormozi pop, karaoke fill and neon glow. Swap fonts, keyword colors and animation in one click.",
    accent: "text-mint-300",
    border: "hover:border-mint-400/45",
  },
  {
    icon: BadgeDollarSign,
    emoji: "💰",
    title: "Whop Affiliate Bounty Tracker",
    body: "Connect your Whop account and every exported clip is tagged to the bounty you're clipping for. Payouts tracked automatically, no spreadsheets.",
    accent: "text-amber-300",
    border: "hover:border-amber-400/45",
  },
  {
    icon: Zap,
    emoji: "⚡",
    title: "Instant 4K 60FPS Rendering",
    body: "GPU-rendered exports land in under 40 seconds. Denoise, sharpen and upscale baked in, so clips look native on TikTok, Reels and Shorts.",
    accent: "text-sky-300",
    border: "hover:border-sky-400/45",
  },
];

export function AdvantageSection() {
  return (
    <section id="features" className="relative border-t border-zinc-800/70 py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-0 h-64 w-96 rounded-full bg-viral-600/10 blur-[110px]" />
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
            <Wand2 className="h-3 w-3 text-viral-400" /> The Whop clipper advantage
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Why clippers dump their editor and ship with GwakMula
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
            The average Whop bounty pays per qualified clip. The clippers winning
            those bounties aren't editing faster — they removed the editing step
            entirely.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {ADVANTAGES.map((item) => (
            <div
              key={item.title}
              className={`group relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-ink-2/70 p-5 transition-all duration-300 hover:-translate-y-1 ${item.border}`}
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-viral-600/8 blur-2xl transition group-hover:bg-viral-600/16" />
              <div className="relative flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-black/50 text-xl">
                  {item.emoji}
                </div>
                <div>
                  <h3 className={`font-display text-[16px] font-semibold ${item.accent}`}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
                    {item.body}
                  </p>
                </div>
                <item.icon className="ml-auto h-5 w-5 shrink-0 text-zinc-700 transition group-hover:text-zinc-500" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MiniStat icon={Gauge} label="Avg. pack time" value="34s" />
          <MiniStat icon={ScanFace} label="Reframe accuracy" value="99.2%" />
          <MiniStat icon={LineChart} label="Avg. score lift" value="+41%" />
          <MiniStat icon={MonitorPlay} label="Formats supported" value="3 ratios" />
        </div>
      </div>
    </section>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-black/40 px-4 py-3">
      <Icon className="h-4 w-4 text-viral-400" />
      <div>
        <p className="text-[10.5px] font-medium tracking-wide text-zinc-500 uppercase">
          {label}
        </p>
        <p className="font-display text-lg font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Whop Bounties                                                             */
/* -------------------------------------------------------------------------- */

const BOUNTIES = [
  {
    creator: "Whop · Iman Gadzhi Course",
    reward: 250,
    perClip: "$250 per 100k views",
    requirement: "9:16 · 30-60s · captions required",
    spots: 42,
    accent: "from-viral-600/25",
  },
  {
    creator: "Kai Cenat · Stream Highlights",
    reward: 150,
    perClip: "$150 per 100k views",
    requirement: "High-energy · 12-25s · no captions",
    spots: 118,
    accent: "from-mint-500/20",
  },
  {
    creator: "Rogan · Best Takes",
    reward: 200,
    perClip: "$200 per 100k views",
    requirement: "Storytelling · 40-70s · karaoke captions",
    spots: 27,
    accent: "from-amber-500/20",
  },
  {
    creator: "Hustle Lab · Side Hustles",
    reward: 100,
    perClip: "$100 per qualified lead",
    requirement: "Tactic reveal · 20-45s · CTA overlay",
    spots: 64,
    accent: "from-sky-500/20",
  },
];

export function BountiesSection() {
  return (
    <section id="bounties" className="relative border-t border-zinc-800/70 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-400/25 bg-mint-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-mint-300 uppercase">
              <Gift className="h-3 w-3" /> Live Whop bounties
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Clip today. Get paid this week.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              GwakMula tags every export with the bounty it belongs to, so your
              clips are already attributed when you upload to Whop.
            </p>
          </div>
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3.5 py-2 text-[13px] font-semibold text-zinc-300 transition hover:border-viral-500/50 hover:text-white"
          >
            <Rocket className="h-3.5 w-3.5 text-viral-400" /> See the leaderboard
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BOUNTIES.map((bounty) => (
            <div
              key={bounty.creator}
              className="group relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-ink-2/70 p-4 transition hover:-translate-y-1 hover:border-mint-400/30"
            >
              <div
                className={`pointer-events-none absolute inset-x-0 -top-20 h-40 bg-linear-to-b ${bounty.accent} to-transparent blur-2xl`}
              />
              <p className="relative text-[11.5px] font-semibold text-zinc-400">
                {bounty.creator}
              </p>
              <p className="relative mt-2 font-display text-3xl font-bold text-mint-300">
                ${bounty.reward}
              </p>
              <p className="relative mt-1 text-[11.5px] text-zinc-500">{bounty.perClip}</p>
              <div className="relative mt-3 rounded-lg border border-zinc-800 bg-black/40 px-2.5 py-2">
                <p className="text-[11px] leading-relaxed text-zinc-400">
                  {bounty.requirement}
                </p>
              </div>
              <div className="relative mt-3 flex items-center justify-between">
                <span className="text-[10.5px] text-zinc-500">
                  {bounty.spots} spots open
                </span>
                <span className="rounded-md border border-mint-400/25 bg-mint-400/10 px-2 py-0.5 text-[10px] font-bold text-mint-300">
                  AUTO-MATCHED
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Social proof / activity / leaderboard preview                             */
/* -------------------------------------------------------------------------- */

export function SocialProofSection({
  entries,
  activity,
}: {
  entries: LeaderboardEntry[];
  activity: ActivityItem[];
}) {
  return (
    <section
      id="community"
      className="relative border-t border-zinc-800/70 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Top clippers this month
              </h2>
              <Link
                href="/leaderboard"
                className="text-[12.5px] font-semibold text-viral-300 transition hover:text-viral-200"
              >
                View full leaderboard →
              </Link>
            </div>
            <div className="mt-5">
              {entries.length > 0 ? (
                <LeaderboardTable entries={entries} compact />
              ) : (
                <p className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
                  Leaderboard warming up.
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Live on the platform
            </h2>
            <div className="mt-5 space-y-2">
              {activity.length === 0 && (
                <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
                  Generate your first pack and it shows up here.
                </p>
              )}
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-ink-2/60 px-3.5 py-3"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-viral-500/12 text-viral-300">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] leading-snug text-zinc-300">
                      <span className="font-semibold text-white">{item.handle}</span>{" "}
                      {item.action}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">{item.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-mint-300">
                    {item.score}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              <ProofStat value="8.4M" label="clips rendered" />
              <ProofStat value="182K" label="clippers" />
              <ProofStat value="$4.1M" label="bounties paid" />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          <Quote
            quote="I was shipping 4 clips a day. Now I ship 40 and my Whop payouts tripled."
            name="@clipswithkay"
            role="Diamond tier · 412M views"
          />
          <Quote
            quote="The hook detection is genuinely better than my editor. It finds moments I'd skip past."
            name="@mulaedits"
            role="Mula Syndicate · 386M views"
          />
          <Quote
            quote="One-click export straight into my bounty folder. That's the whole workflow."
            name="@verticalvince"
            role="GwakMula Elite · 301M views"
          />
        </div>
      </div>
    </section>
  );
}

function ProofStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-black/40 px-3 py-2.5 text-center">
      <p className="font-display text-lg font-bold text-white">{value}</p>
      <p className="text-[10.5px] tracking-wide text-zinc-500 uppercase">{label}</p>
    </div>
  );
}

function Quote({ quote, name, role }: { quote: string; name: string; role: string }) {
  return (
    <figure className="rounded-2xl border border-zinc-800/80 bg-ink-2/70 p-4">
      <MessageSquare className="h-4 w-4 text-viral-400" />
      <blockquote className="mt-3 text-[13.5px] leading-relaxed text-zinc-300">
        “{quote}”
      </blockquote>
      <figcaption className="mt-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-viral-500 to-viral-700 text-[10px] font-bold text-white">
          {name.slice(1, 3).toUpperCase()}
        </span>
        <span>
          <span className="block text-[12px] font-semibold text-white">{name}</span>
          <span className="block text-[10.5px] text-zinc-500">{role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */
/*  API docs                                                                  */
/* -------------------------------------------------------------------------- */

const SNIPPET = `POST /api/generate
{
  "url": "https://youtube.com/watch?v=dQw4w9WgXcQ"
}

200 OK
{
  "job": {
    "id": "9f1c…", "clipCount": 11, "topScore": 99,
    "title": "How I Built A $30M Whop Empire",
    "channel": "Iman Gadzhi"
  },
  "clips": [
    {
      "rank": 1, "viralityScore": 99,
      "title": "The exact moment he made $50K on Whop",
      "startSec": 765, "endSec": 803,
      "captionStyle": "hormozi", "aspectRatio": "9:16"
    }
  ]
}`;

export function ApiSection() {
  return (
    <section id="api" className="relative border-t border-zinc-800/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
              <Code2 className="h-3 w-3 text-viral-400" /> API
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Wire GwakMula into your own pipeline
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              One endpoint in, ranked clips out. Push clip packs straight into
              your editor, your Whop bounty tracker, or your own dashboard.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                "POST /api/generate — clip any YouTube URL",
                "GET /api/jobs/:id — fetch a pack with all clips",
                "PATCH /api/clips/:id — swap caption style & ratio",
                "POST /api/clips/:id/actions — export, download, share",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint-400" />
                  <code className="font-mono text-[12.5px] text-zinc-300">{line}</code>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-black/70">
            <div className="flex items-center gap-1.5 border-b border-zinc-800 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-mint-400/70" />
              <span className="ml-2 font-mono text-[11px] text-zinc-500">
                gwakmula-api.ts
              </span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-zinc-300">
              {SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  How it works                                                              */
/* -------------------------------------------------------------------------- */

const STEPS = [
  {
    title: "Paste the link",
    body: "Drop any long-form YouTube video, podcast or stream VOD. Public links work instantly.",
    icon: Layers,
  },
  {
    title: "AI finds the moments",
    body: "We score 1,482 candidate windows on hooks, energy, emotion and retention spikes.",
    icon: Sparkles,
  },
  {
    title: "Ship & get paid",
    body: "Export 9:16 clips with animated captions, then track the Whop bounty on each upload.",
    icon: Lock,
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative border-t border-zinc-800/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Three steps. Zero editing.
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="relative rounded-2xl border border-zinc-800/80 bg-ink-2/60 p-5"
            >
              <span className="absolute right-4 top-4 font-display text-5xl font-bold text-zinc-800/70">
                {i + 1}
              </span>
              <step.icon className="h-5 w-5 text-viral-400" />
              <h3 className="mt-3 font-display text-[16px] font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
