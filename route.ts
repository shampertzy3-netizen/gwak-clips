import { recordClipAction, type ClipActionKind } from "@/lib/repo";

export const dynamic = "force-dynamic";

const KINDS: ClipActionKind[] = ["export", "download", "link"];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let kind: string = "";
  try {
    const body = (await request.json()) as { kind?: unknown };
    kind = typeof body.kind === "string" ? body.kind : "";
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!KINDS.includes(kind as ClipActionKind)) {
    return Response.json({ ok: false, error: "Unknown action." }, { status: 422 });
  }

  try {
    const clip = await recordClipAction(id, kind as ClipActionKind);
    if (!clip) {
      return Response.json({ ok: false, error: "Clip not found." }, { status: 404 });
    }
    return Response.json({
      ok: true,
      clip,
      shareUrl: `https://gwakmulayt.com/c/${clip.id.slice(0, 8)}`,
      renderMs: 4200 + Math.round(Math.random() * 2600),
    });
  } catch (error) {
    console.error("[clip action] failed", error);
    return Response.json({ ok: false, error: "Action failed." }, { status: 500 });
  }
}
