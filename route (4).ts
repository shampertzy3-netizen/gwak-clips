import { getJobWithClips } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const result = await getJobWithClips(id);
    if (!result) {
      return Response.json({ ok: false, error: "Job not found." }, { status: 404 });
    }
    return Response.json(result);
  } catch (error) {
    console.error("[job] failed", error);
    return Response.json(
      { ok: false, error: "Could not load this job." },
      { status: 500 },
    );
  }
}
