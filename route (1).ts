import { updateClipOptions } from "@/lib/repo";
import type { AspectRatioId, CaptionStyleId } from "@/lib/types";

export const dynamic = "force-dynamic";

const CAPTION_IDS: CaptionStyleId[] = ["hormozi", "karaoke", "neon", "minimal"];
const ASPECT_IDS: AspectRatioId[] = ["9:16", "1:1", "16:9"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let body: { captionStyle?: unknown; aspectRatio?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const patch: { captionStyle?: CaptionStyleId; aspectRatio?: AspectRatioId } = {};

  if (typeof body.captionStyle === "string") {
    if (!CAPTION_IDS.includes(body.captionStyle as CaptionStyleId)) {
      return Response.json({ ok: false, error: "Unknown caption style." }, { status: 422 });
    }
    patch.captionStyle = body.captionStyle as CaptionStyleId;
  }

  if (typeof body.aspectRatio === "string") {
    if (!ASPECT_IDS.includes(body.aspectRatio as AspectRatioId)) {
      return Response.json({ ok: false, error: "Unknown aspect ratio." }, { status: 422 });
    }
    patch.aspectRatio = body.aspectRatio as AspectRatioId;
  }

  if (Object.keys(patch).length === 0) {
    return Response.json({ ok: false, error: "Nothing to update." }, { status: 400 });
  }

  try {
    const clip = await updateClipOptions(id, patch);
    if (!clip) {
      return Response.json({ ok: false, error: "Clip not found." }, { status: 404 });
    }
    return Response.json({ ok: true, clip });
  } catch (error) {
    console.error("[clip patch] failed", error);
    return Response.json({ ok: false, error: "Update failed." }, { status: 500 });
  }
}
