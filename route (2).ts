import { createGeneration } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let url = "";
  try {
    const body = (await request.json()) as { url?: unknown };
    url = typeof body.url === "string" ? body.url : "";
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!url.trim()) {
    return Response.json(
      { ok: false, error: "Paste a YouTube link to start clipping." },
      { status: 400 },
    );
  }

  try {
    const outcome = await createGeneration(url);
    if (!outcome.ok) {
      return Response.json({ ok: false, error: outcome.error }, { status: 422 });
    }
    return Response.json(outcome.result);
  } catch (error) {
    console.error("[generate] failed", error);
    return Response.json(
      { ok: false, error: "Generation failed. Please try again." },
      { status: 500 },
    );
  }
}
