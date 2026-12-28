import { db } from "@/db";
import { leaderboardEntries } from "@/db/schema";
import { sql } from "drizzle-orm";

const SEED = [
  {
    handle: "@clipswithkay",
    displayName: "KayDaClips",
    crew: "GwakMula Elite",
    clipsShipped: 1284,
    viewsLabel: "412M",
    bountyEarned: 48250,
    tier: "Diamond",
    streakDays: 96,
    bestScore: 99,
    badges: ["Top 1% Retention", "Whop Verified", "48h Turnaround"],
  },
  {
    handle: "@mulaedits",
    displayName: "MulaEdits",
    crew: "Mula Syndicate",
    clipsShipped: 1102,
    viewsLabel: "386M",
    bountyEarned: 41300,
    tier: "Diamond",
    streakDays: 74,
    bestScore: 98,
    badges: ["Hook Wizard", "Whop Verified"],
  },
  {
    handle: "@verticalvince",
    displayName: "VerticalVince",
    crew: "GwakMula Elite",
    clipsShipped: 971,
    viewsLabel: "301M",
    bountyEarned: 34800,
    tier: "Platinum",
    streakDays: 61,
    bestScore: 98,
    badges: ["4K Master", "48h Turnaround"],
  },
  {
    handle: "@shortformstan",
    displayName: "ShortFormStan",
    crew: "Independent",
    clipsShipped: 866,
    viewsLabel: "244M",
    bountyEarned: 28950,
    tier: "Platinum",
    streakDays: 55,
    bestScore: 97,
    badges: ["Hook Wizard"],
  },
  {
    handle: "@thecaptionqueen",
    displayName: "CaptionQueen",
    crew: "Mula Syndicate",
    clipsShipped: 742,
    viewsLabel: "198M",
    bountyEarned: 24600,
    tier: "Platinum",
    streakDays: 44,
    bestScore: 97,
    badges: ["Caption Artist", "Top 1% Retention"],
  },
  {
    handle: "@dayonedre",
    displayName: "DayOneDre",
    crew: "GwakMula Elite",
    clipsShipped: 618,
    viewsLabel: "142M",
    bountyEarned: 19750,
    tier: "Gold",
    streakDays: 39,
    bestScore: 96,
    badges: ["Whop Verified"],
  },
  {
    handle: "@reelsbyrio",
    displayName: "ReelsByRio",
    crew: "Independent",
    clipsShipped: 554,
    viewsLabel: "118M",
    bountyEarned: 16400,
    tier: "Gold",
    streakDays: 31,
    bestScore: 96,
    badges: ["48h Turnaround"],
  },
  {
    handle: "@themontageman",
    displayName: "TheMontageMan",
    crew: "GwakMula Elite",
    clipsShipped: 481,
    viewsLabel: "97M",
    bountyEarned: 13150,
    tier: "Gold",
    streakDays: 27,
    bestScore: 95,
    badges: ["4K Master"],
  },
  {
    handle: "@kaiclipsdaily",
    displayName: "KaiClipsDaily",
    crew: "Stream Syndicate",
    clipsShipped: 412,
    viewsLabel: "86M",
    bountyEarned: 10800,
    tier: "Gold",
    streakDays: 22,
    bestScore: 95,
    badges: ["Speed Runner"],
  },
  {
    handle: "@novaedits",
    displayName: "NovaEdits",
    crew: "Independent",
    clipsShipped: 358,
    viewsLabel: "74M",
    bountyEarned: 9200,
    tier: "Silver",
    streakDays: 18,
    bestScore: 94,
    badges: ["Rising Star"],
  },
  {
    handle: "@gwtalez",
    displayName: "GwTalez",
    crew: "Mula Syndicate",
    clipsShipped: 296,
    viewsLabel: "61M",
    bountyEarned: 7450,
    tier: "Silver",
    streakDays: 14,
    bestScore: 94,
    badges: ["Rising Star"],
  },
  {
    handle: "@freshcutfred",
    displayName: "FreshCutFred",
    crew: "Stream Syndicate",
    clipsShipped: 238,
    viewsLabel: "52M",
    bountyEarned: 6100,
    tier: "Silver",
    streakDays: 11,
    bestScore: 93,
    badges: ["Speed Runner"],
  },
];

let seeded = false;

export async function ensureLeaderboardSeed(): Promise<void> {
  if (seeded) return;
  try {
    const [row] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(leaderboardEntries);
    if ((row?.count ?? 0) === 0) {
      await db.insert(leaderboardEntries).values(SEED).onConflictDoNothing();
    }
    seeded = true;
  } catch {
    // Swallow: the marketing page still renders without leaderboard data.
  }
}
