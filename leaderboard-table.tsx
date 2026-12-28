import { Crown, Flame, Trophy } from "lucide-react";
import { formatBounty, type LeaderboardEntry } from "@/lib/types";

const TIER_STYLES: Record<string, string> = {
  Diamond: "border-sky-300/30 bg-sky-300/10 text-sky-200",
  Platinum: "border-zinc-300/30 bg-zinc-300/10 text-zinc-200",
  Gold: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  Silver: "border-zinc-400/25 bg-zinc-400/10 text-zinc-300",
  Bronze: "border-orange-700/30 bg-orange-700/10 text-orange-300",
};

export function LeaderboardTable({
  entries,
  compact = false,
}: {
  entries: LeaderboardEntry[];
  compact?: boolean;
}) {
  const rows = compact ? entries.slice(0, 6) : entries;

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-ink-2/60">
      <div className="hidden grid-cols-[46px_1.6fr_1fr_1fr_1fr_92px] gap-3 border-b border-zinc-800 bg-black/40 px-4 py-2.5 text-[10.5px] font-bold tracking-wider text-zinc-500 uppercase sm:grid">
        <span>Rank</span>
        <span>Clipper</span>
        <span className="text-right">Clips</span>
        <span className="text-right">Views</span>
        <span className="text-right">Bounty</span>
        <span className="text-right">Tier</span>
      </div>

      <div className="divide-y divide-zinc-800/70">
        {rows.map((entry, i) => {
          const rank = i + 1;
          const medal =
            rank === 1 ? "text-amber-300" : rank === 2 ? "text-zinc-300" : rank === 3 ? "text-orange-400" : "text-zinc-600";
          return (
            <div
              key={entry.id}
              className="grid grid-cols-[38px_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-viral-500/5 sm:grid-cols-[46px_1.6fr_1fr_1fr_1fr_92px]"
            >
              <span
                className={`flex items-center justify-center gap-1 font-display text-sm font-bold tabular-nums ${medal}`}
              >
                {rank <= 3 ? (
                  rank === 1 ? (
                    <Crown className="h-4 w-4" />
                  ) : (
                    <Trophy className="h-3.5 w-3.5" />
                  )
                ) : (
                  rank
                )}
              </span>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-display text-[13.5px] font-semibold text-white">
                    {entry.displayName}
                  </span>
                  {rank <= 3 && (
                    <Flame className="h-3 w-3 shrink-0 text-orange-400" />
                  )}
                </div>
                <div className="mt-0.5 flex items-center gap-2 truncate text-[11px] text-zinc-500">
                  <span className="font-mono text-viral-300/80">{entry.handle}</span>
                  <span className="hidden sm:inline">· {entry.crew}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right sm:contents">
                <span className="hidden text-right font-mono text-[12.5px] tabular-nums text-zinc-300 sm:block">
                  {entry.clipsShipped.toLocaleString()}
                </span>
                <span className="hidden text-right font-mono text-[12.5px] tabular-nums text-zinc-300 sm:block">
                  {entry.viewsLabel}
                </span>
                <span className="ml-auto font-display text-[13px] font-bold tabular-nums text-mint-300 sm:ml-0 sm:text-right">
                  {formatBounty(entry.bountyEarned)}
                </span>
                <span className="hidden justify-end sm:flex">
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                      TIER_STYLES[entry.tier] ?? TIER_STYLES.Bronze
                    }`}
                  >
                    {entry.tier}
                  </span>
                </span>
              </div>

              <span className="col-span-3 flex flex-wrap gap-1.5 pt-1 sm:hidden">
                <span className="rounded border border-zinc-800 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  {entry.clipsShipped.toLocaleString()} clips
                </span>
                <span className="rounded border border-zinc-800 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  {entry.viewsLabel} views
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
