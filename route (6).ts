import { ensureLeaderboardSeed } from "@/db/seed";
import { listActivity, listLeaderboard } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureLeaderboardSeed();
    const [entries, activity] = await Promise.all([
      listLeaderboard(),
      listActivity(6),
    ]);
    return Response.json({ entries, activity });
  } catch (error) {
    console.error("[leaderboard] failed", error);
    return Response.json({ entries: [], activity: [] });
  }
}
