import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Studio } from "@/components/studio";
import { PricingSection } from "@/components/pricing";
import {
  AdvantageSection,
  ApiSection,
  BountiesSection,
  HowItWorks,
  SocialProofSection,
} from "@/components/sections";
import { ensureLeaderboardSeed } from "@/db/seed";
import { listActivity, listLeaderboard } from "@/lib/repo";
import type { ActivityItem, LeaderboardEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let entries: LeaderboardEntry[] = [];
  let activity: ActivityItem[] = [];

  try {
    await ensureLeaderboardSeed();
    const [leaderboard, feed] = await Promise.all([
      listLeaderboard(),
      listActivity(5),
    ]);
    entries = leaderboard;
    activity = feed;
  } catch (error) {
    console.error("[home] database unavailable", error);
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <SiteNav />
      <main>
        <Studio />
        <AdvantageSection />
        <BountiesSection />
        <HowItWorks />
        <SocialProofSection entries={entries} activity={activity} />
        <ApiSection />
        <PricingSection />
      </main>
      <SiteFooter />
    </div>
  );
}
