import Link from "next/link";
import { ArrowLeft, Crown, Flame, Trophy } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { ensureLeaderboardSeed } from "@/db/seed";
import { listLeaderboard } from "@/lib/repo";
import { formatBounty, type LeaderboardEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Whop Clipper Leaderboard — GwakMula.yt",
  description:
    "The top Whop clippers ranked by clips shipped, views delivered and bounties earned with GwakMula.yt.",
};

export default async function LeaderboardPage() {
  let entries: LeaderboardEntry[] = [];
  try {
    await ensureLeaderboardSeed();
    entries = await listLeaderboard();
  } catch (error) {
    console.error("[leaderboard] database unavailable", error);
  }

  const totalBounty = entries.reduce((acc, e) => acc + e.bountyEarned, 0);
  const totalClips = entries.reduce((acc, e) => acc + e.clipsShipped, 0);
  const totalViews = entries.reduce(
    (acc, e) => acc + (Number.parseFloat(e.viewsLabel) || 0),
    0,
  );
  const champion = entries[0];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <SiteNav />

      <main className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
          <div className="absolute -top-32 left-1/2 h-80 w-[560px] -translate-x-1/2 rounded-full bg-viral-600/18 blur-[110px]" />
        </div>

        <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-zinc-500 transition hover:text-viral-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the clipper
          </Link>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                <Trophy className="h-3 w-3" /> Season 4 · resets in 12 days
              </span>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Whop Clipper Leaderboard
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-zinc-400">
                Ranked by bounties earned on clips generated with GwakMula.yt.
                Top 10 each season split a $25,000 bonus pool.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <SummaryStat value={formatBounty(totalBounty)} label="bounty paid" />
              <SummaryStat value={totalClips.toLocaleString()} label="clips shipped" />
              <SummaryStat value={`${totalViews.toFixed(0)}M+`} label="views driven" />
            </div>
          </div>

          {champion && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-amber-400/25 bg-linear-to-r from-amber-500/10 via-viral-600/10 to-transparent p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-amber-600 text-ink shadow-[0_0_34px_-8px_rgba(251,191,36,0.9)]">
                  <Crown className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                    Season champion
                  </p>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {champion.displayName}{" "}
                    <span className="font-mono text-sm font-normal text-viral-300">
                      {champion.handle}
                    </span>
                  </h2>
                  <p className="mt-1 text-[12.5px] text-zinc-400">
                    {champion.crew} · {champion.clipsShipped.toLocaleString()} clips ·{" "}
                    {champion.viewsLabel} views · {champion.streakDays}-day streak
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="font-display text-3xl font-bold text-mint-300 tabular-nums">
                    {formatBounty(champion.bountyEarned)}
                  </p>
                  <p className="text-[11px] tracking-wide text-zinc-500 uppercase">
                    bounties earned
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {champion.badges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-black/40 px-2 py-0.5 text-[10.5px] font-semibold text-amber-200"
                  >
                    <Flame className="h-3 w-3" /> {badge}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            {entries.length > 0 ? (
              <LeaderboardTable entries={entries} />
            ) : (
              <p className="rounded-2xl border border-dashed border-zinc-800 p-12 text-center text-sm text-zinc-500">
                The leaderboard is warming up. Generate a clip pack to enter the
                season.
              </p>
            )}
          </div>

          <p className="mt-6 text-center text-[12px] text-zinc-600">
            Rankings refresh every 6 hours. Payout data synced from connected Whop
            accounts.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function SummaryStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-black/40 px-3.5 py-2.5 text-center">
      <p className="font-display text-lg font-bold text-white tabular-nums">{value}</p>
      <p className="text-[10.5px] tracking-wide text-zinc-500 uppercase">{label}</p>
    </div>
  );
}
