import type {
  AspectRatioId,
  CaptionStyleId,
  ClipDTO,
  GenerationResult,
} from "./types";

/* -------------------------------------------------------------------------- */
/*  Seeded RNG so the same YouTube link always yields the same "AI" result    */
/* -------------------------------------------------------------------------- */

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------------------- */
/*  URL parsing                                                               */
/* -------------------------------------------------------------------------- */

export type ParsedSource = {
  ok: boolean;
  videoId: string;
  canonicalUrl: string;
  thumbnailUrl: string | null;
  error?: string;
};

const YT_ID = /^[a-zA-Z0-9_-]{11}$/;

export function parseYouTubeSource(raw: string): ParsedSource {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      videoId: "",
      canonicalUrl: "",
      thumbnailUrl: null,
      error: "Paste a YouTube link to start clipping.",
    };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return {
      ok: false,
      videoId: "",
      canonicalUrl: "",
      thumbnailUrl: null,
      error: "That doesn't look like a valid URL.",
    };
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const allowed = ["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"];
  if (!allowed.includes(host)) {
    return {
      ok: false,
      videoId: "",
      canonicalUrl: "",
      thumbnailUrl: null,
      error: "Only YouTube links are supported right now.",
    };
  }

  let id = "";
  if (host === "youtu.be") {
    id = url.pathname.replace(/^\//, "").split("/")[0] ?? "";
  } else if (url.pathname === "/watch") {
    id = url.searchParams.get("v") ?? "";
  } else if (url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/live/")) {
    id = url.pathname.split("/")[2] ?? "";
  } else if (url.pathname.startsWith("/embed/")) {
    id = url.pathname.split("/")[2] ?? "";
  }

  if (!YT_ID.test(id)) {
    return {
      ok: false,
      videoId: "",
      canonicalUrl: "",
      thumbnailUrl: null,
      error: "Couldn't find a video ID in that link. Try a /watch?v= link.",
    };
  }

  return {
    ok: true,
    videoId: id,
    canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

/* -------------------------------------------------------------------------- */
/*  Content pools                                                             */
/* -------------------------------------------------------------------------- */

type VideoProfile = {
  title: string;
  channel: string;
  topic: string;
  durationSec: number;
  viewsLabel: string;
  publishedLabel: string;
};

const PROFILES: VideoProfile[] = [
  {
    title: "How I Built A $30M Whop Empire From My Bedroom",
    channel: "Iman Gadzhi",
    topic: "Business",
    durationSec: 4980,
    viewsLabel: "4.1M views",
    publishedLabel: "3 weeks ago",
  },
  {
    title: "24 Hour Live Stream: The Ratatouille Finale",
    channel: "Kai Cenat Live",
    topic: "Streaming",
    durationSec: 85_200,
    viewsLabel: "31.2M views",
    publishedLabel: "5 days ago",
  },
  {
    title: "#2147 — The Truth About Money Nobody Tells You",
    channel: "The Joe Rogan Experience",
    topic: "Podcast",
    durationSec: 10_240,
    viewsLabel: "18.9M views",
    publishedLabel: "1 month ago",
  },
  {
    title: "The Whop Business Course: 0 To 100K Members",
    channel: "Whop Originals",
    topic: "Business",
    durationSec: 6120,
    viewsLabel: "1.7M views",
    publishedLabel: "2 weeks ago",
  },
  {
    title: "I Tried Every Money-Making Side Hustle For 30 Days",
    channel: "Hustle Lab",
    topic: "Business",
    durationSec: 3720,
    viewsLabel: "9.4M views",
    publishedLabel: "6 days ago",
  },
  {
    title: "Full Masterclass: Viral Storytelling For Short Form",
    channel: "Creator Science",
    topic: "Education",
    durationSec: 5460,
    viewsLabel: "2.6M views",
    publishedLabel: "2 months ago",
  },
  {
    title: "Reacting To The Craziest Clips On The Internet",
    channel: "Stream Highlights",
    topic: "Streaming",
    durationSec: 2820,
    viewsLabel: "12.1M views",
    publishedLabel: "1 week ago",
  },
  {
    title: "The Psychology Of A Hook That Stops The Scroll",
    channel: "Creator Science",
    topic: "Education",
    durationSec: 4380,
    viewsLabel: "880K views",
    publishedLabel: "4 weeks ago",
  },
];

type ClipSeed = {
  title: string;
  hook: string;
  transcript: string;
  tags: string[];
  hookTypes: string[];
  captionLines: string[];
};

const CLIP_SEEDS: ClipSeed[] = [
  {
    title: "The exact moment he made $50K on Whop",
    hook: "He opens his dashboard live and shows the number nobody believes.",
    transcript:
      "Everybody said you can't make money without a product. Watch this. That is fifty thousand dollars in forty eight hours from one Whop page.",
    tags: ["money", "high-energy"],
    hookTypes: ["Curiosity Gap", "Number Reveal"],
    captionLines: ["WATCH THIS", "THAT'S $50,000", "IN 48 HOURS"],
  },
  {
    title: "\"Nobody is coming to save you\" — full send mode",
    hook: "The brutal 9-second pep talk that got 40M views as a clip.",
    transcript:
      "Nobody is coming to save you. Not your mom, not your boss, not the algorithm. You either build it or you watch somebody else build it.",
    tags: ["storytelling", "emotional"],
    hookTypes: ["Contrarian Statement"],
    captionLines: ["NOBODY IS COMING", "TO SAVE YOU"],
  },
  {
    title: "The 3-word opener that 10x'd his retention",
    hook: "He breaks down the exact first line he uses on every viral clip.",
    transcript:
      "There are three words that changed my retention curve forever. Say the thing they are already thinking.",
    tags: ["tutorial", "hook"],
    hookTypes: ["Meta Hook", "Tutorial"],
    captionLines: ["THESE 3 WORDS", "CHANGED EVERYTHING"],
  },
  {
    title: "He quit his job at 22 and cried in the parking lot",
    hook: "Raw story beat — perfect 26 second emotional arc for Reels.",
    transcript:
      "I sat in my car for two hours after I quit. Cried like a baby. Then I drove home and built my first funnel that same night.",
    tags: ["storytelling", "emotional"],
    hookTypes: ["Vulnerability", "Story Arc"],
    captionLines: ["I QUIT AT 22", "CRIED IN MY CAR", "BUILT IT ANYWAY"],
  },
  {
    title: "Why your first 3 seconds are losing you millions",
    hook: "Retention-spike analysis with the graph on screen. Huge for editors.",
    transcript:
      "If your hook doesn't land in three seconds, the rest of the video is irrelevant. Here's the drop-off, look at the graph.",
    tags: ["tutorial", "hook"],
    hookTypes: ["Data Proof"],
    captionLines: ["3 SECONDS", "THAT'S ALL YOU GET"],
  },
  {
    title: "\"I was dead broke eating rice\" — the comeback story",
    hook: "Classic rags-to-riches arc with a clean punchline at the end.",
    transcript:
      "I had eleven dollars in my account. Eleven. I was eating rice twice a day. Six months later that same funnel did six figures.",
    tags: ["storytelling", "money"],
    hookTypes: ["Before / After"],
    captionLines: ["$11 IN MY ACCOUNT", "6 MONTHS LATER..."],
  },
  {
    title: "The clip where the whole room went silent",
    hook: "Peak energy moment — loud audio spike detected at 12:45.",
    transcript:
      "You're telling me you'd rather be comfortable than be rich? Say it out loud. Say it to my face.",
    tags: ["high-energy", "contrarian"],
    hookTypes: ["Confrontation", "Pattern Interrupt"],
    captionLines: ["SAY IT", "TO MY FACE"],
  },
  {
    title: "The pricing trick that sold out his course in 9 minutes",
    hook: "Actionable tactic — comment bait potential is off the charts.",
    transcript:
      "I priced it at ninety seven instead of one hundred. That's it. It sold out in nine minutes. Psychology beats marketing.",
    tags: ["tutorial", "money"],
    hookTypes: ["Tactic Reveal"],
    captionLines: ["$97 NOT $100", "SOLD OUT IN 9 MIN"],
  },
  {
    title: "\"You're not lazy, you're unclear\" — the reframe",
    hook: "Shareable quote card moment. Great for text-on-screen edits.",
    transcript:
      "You are not lazy. You have never actually decided. Decide once and the confusion disappears.",
    tags: ["storytelling", "contrarian"],
    hookTypes: ["Reframe", "Quote Card"],
    captionLines: ["YOU'RE NOT LAZY", "YOU'RE UNCLEAR"],
  },
  {
    title: "He shows the email that got him banned (then unbanned)",
    hook: "Suspense loop that resolves in the final 4 seconds. Retention gold.",
    transcript:
      "I got the email at 2am. Account terminated. I sent one reply and twelve hours later it was reversed.",
    tags: ["storytelling", "hook"],
    hookTypes: ["Suspense Loop"],
    captionLines: ["THE 2AM EMAIL", "ACCOUNT TERMINATED"],
  },
  {
    title: "The one metric that predicts a viral clip every time",
    hook: "Data-driven takeaway — perfect for a carousel follow-up post.",
    transcript:
      "Stop looking at views. Watch the 3 second hold rate. That single number predicts everything else.",
    tags: ["tutorial", "hook"],
    hookTypes: ["Data Proof", "Authority"],
    captionLines: ["FORGET VIEWS", "WATCH THIS NUMBER"],
  },
  {
    title: "Ratatouille chaos: 4 seconds that broke the internet",
    hook: "Peak-crazy stream moment. Fast cut, caption-free edit works best.",
    transcript:
      "CHAT WHAT IS HAPPENING. WHAT IS HAPPENING RIGHT NOW.",
    tags: ["high-energy"],
    hookTypes: ["Pattern Interrupt"],
    captionLines: ["CHAT WHAT IS", "HAPPENING"],
  },
  {
    title: "\"Work 8 hours, sleep 8 hours, that's a waste\" — take",
    hook: "Spicy contrarian take — built for comment-section warfare.",
    transcript:
      "If you work eight hours and sleep eight hours, you have eight hours left. What did you do with them?",
    tags: ["contrarian", "high-energy"],
    hookTypes: ["Contrarian Statement"],
    captionLines: ["8 HOURS LEFT", "WHAT DID YOU DO?"],
  },
  {
    title: "The $0 ad strategy that prints leads on autopilot",
    hook: "Pure value clip with a clear step-by-step structure.",
    transcript:
      "Zero dollars in ads. One DM script. Two hundred leads a day on complete autopilot.",
    tags: ["tutorial", "money"],
    hookTypes: ["Tactic Reveal"],
    captionLines: ["$0 IN ADS", "200 LEADS A DAY"],
  },
  {
    title: "He reads his first ever DM from a hater",
    hook: "Emotional payoff after a long setup. Ends on a laugh.",
    transcript:
      "\"You're a scammer and you'll fail.\" I still have that message. I read it when I close a big deal.",
    tags: ["storytelling", "emotional"],
    hookTypes: ["Payoff", "Vulnerability"],
    captionLines: ["MY FIRST HATER DM", "I STILL READ IT"],
  },
  {
    title: "The studio setup that made his clips look cinematic",
    hook: "B-roll friendly. Excellent for a 21 second fast-cut banger.",
    transcript:
      "One softbox, one lav mic, one wall. That's the entire setup. Everything else is a distraction.",
    tags: ["tutorial"],
    hookTypes: ["Tactic Reveal"],
    captionLines: ["ONE SOFTBOX", "THAT'S IT"],
  },
];

const VIRALITY_LABELS = [
  "High Retention",
  "Extreme Hook Strength",
  "Comment Bait",
  "Watch-Through King",
  "Scroll Stopper",
];

const VIEW_SCALE = [
  "1.2M",
  "2.8M",
  "4.6M",
  "7.1M",
  "11.4M",
  "18.9M",
  "26.3M",
  "41.7M",
  "58.2M",
  "94.6M",
];

/* -------------------------------------------------------------------------- */
/*  Generation                                                                */
/* -------------------------------------------------------------------------- */

export function buildJobAndClips(
  parsed: ParsedSource,
  jobOverrides?: { jobId?: string; createdAt?: Date },
): GenerationResult {
  const rng = mulberry32(hashString(parsed.videoId));
  const profile = PROFILES[Math.floor(rng() * PROFILES.length)];

  const jobDuration = Math.round(
    profile.durationSec * (0.85 + rng() * 0.3),
  );

  const clipTotal = 9 + Math.floor(rng() * 3); // 9-11 clips

  // De-duplicated, deterministic selection of clip seeds.
  const picked: ClipSeed[] = [];
  const used = new Set<number>();
  while (picked.length < clipTotal) {
    const idx = Math.floor(rng() * CLIP_SEEDS.length);
    if (used.has(idx)) continue;
    used.add(idx);
    picked.push(CLIP_SEEDS[idx]);
  }

  // Always guarantee at least 3 clips scoring 90+ so the filter tab is useful.
  const scores: number[] = [];
  for (let i = 0; i < clipTotal; i += 1) {
    const base = 99 - i * 3 - Math.floor(rng() * 6);
    scores.push(Math.max(58, Math.min(99, base)));
  }
  scores[0] = 97 + Math.floor(rng() * 3);
  scores[1] = Math.max(90, scores[1]);
  scores[2] = Math.max(90, scores[2]);

  const jobId = jobOverrides?.jobId ?? `job_${parsed.videoId}`;
  const createdAt = jobOverrides?.createdAt ?? new Date();

  const clips: ClipDTO[] = picked.map((seed, i) => {
    const clipLength =
      seed.tags.includes("high-energy") && i % 3 === 0
        ? 12 + Math.floor(rng() * 12)
        : 22 + Math.floor(rng() * 34);

    const start = Math.floor(
      rng() * Math.max(1, jobDuration - clipLength - 120),
    );
    const end = start + clipLength;

    const score = scores[i];
    const retentionCurve = Array.from({ length: 28 }, (_, k) => {
      const decay = 100 - k * (1.1 + (1 - score / 100) * 1.6);
      const bump = k > 8 && k < 15 ? 6 : 0;
      return Math.max(18, Math.round(decay + bump + (rng() * 8 - 4)));
    });

    const stylePool: CaptionStyleId[] = ["hormozi", "karaoke", "neon", "minimal"];

    return {
      id: `${jobId}_clip_${i + 1}`,
      rank: i + 1,
      title: seed.title,
      hook: seed.hook,
      transcript: seed.transcript,
      startSec: start,
      endSec: end,
      viralityScore: score,
      viralityLabel:
        VIRALITY_LABELS[Math.floor(rng() * VIRALITY_LABELS.length)] ??
        "High Retention",
      tags: seed.tags,
      captionStyle: stylePool[i % stylePool.length] ?? "hormozi",
      aspectRatio: "9:16" as AspectRatioId,
      captionLines: seed.captionLines,
      retentionCurve,
      estimatedViews: VIEW_SCALE[Math.floor(rng() * VIEW_SCALE.length)] ?? "1.4M",
      hookTypes: seed.hookTypes,
      whopBounty: [50, 75, 100, 150, 200, 250, 400][Math.floor(rng() * 7)] ?? 50,
      exportsCount: 0,
      downloadsCount: 0,
    };
  });

  const avgScore = Math.round(
    clips.reduce((acc, c) => acc + c.viralityScore, 0) / clips.length,
  );

  return {
    job: {
      id: jobId,
      sourceUrl: parsed.canonicalUrl,
      videoId: parsed.videoId,
      title: profile.title,
      channel: profile.channel,
      durationSec: jobDuration,
      thumbnailUrl: parsed.thumbnailUrl,
      viewsLabel: profile.viewsLabel,
      publishedLabel: profile.publishedLabel,
      topic: profile.topic,
      clipCount: clips.length,
      avgScore,
      topScore: clips.reduce((m, c) => Math.max(m, c.viralityScore), 0),
      createdAt: createdAt.toISOString(),
    },
    clips,
  };
}

export const PRESETS = [
  {
    label: "Kai Cenat Stream",
    url: "https://www.youtube.com/watch?v=8fKxqY2r7Lm",
    emoji: "🔥",
  },
  {
    label: "Joe Rogan Podcast",
    url: "https://www.youtube.com/watch?v=4Vp3r9kQzX1",
    emoji: "🎙️",
  },
  {
    label: "Iman Gadzhi Masterclass",
    url: "https://www.youtube.com/watch?v=Qm7bX2nT4vZ",
    emoji: "💸",
  },
  {
    label: "Whop Business Course",
    url: "https://www.youtube.com/watch?v=zR8wT1yH6cB",
    emoji: "⚡",
  },
] as const;

export const PROCESSING_STEPS = [
  {
    id: "fetch",
    label: "Fetching video transcript & audio waveform...",
    detail: "Downloading 1080p source + auto-transcribing 78 languages",
    duration: 1400,
  },
  {
    id: "analyze",
    label: "Analyzing viral hooks, high-energy moments, and retention spikes...",
    detail: "Scoring 1,482 segments for hook strength & emotional payoff",
    duration: 1900,
  },
  {
    id: "reframe",
    label: "Auto-reframing to 9:16 Vertical Video...",
    detail: "Speaker tracking + face-detection crop locked at 60fps",
    duration: 1600,
  },
  {
    id: "captions",
    label: "Generating Hormozi-style animated captions...",
    detail: "Word-level timing, keyword highlighting, 4 caption presets",
    duration: 1300,
  },
  {
    id: "render",
    label: "Rendering 4K clips & ranking by virality...",
    detail: "Upscaling to 4K60 + assigning Whop bounty values",
    duration: 1200,
  },
] as const;
