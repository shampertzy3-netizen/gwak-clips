import { listRecentJobs } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const jobs = await listRecentJobs(8);
    return Response.json({ jobs });
  } catch (error) {
    console.error("[jobs] failed", error);
    return Response.json({ jobs: [] }, { status: 200 });
  }
}
