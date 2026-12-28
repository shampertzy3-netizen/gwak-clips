import { createLead } from "@/lib/repo";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let email = "";
  let source = "hero";
  try {
    const body = (await request.json()) as { email?: unknown; source?: unknown };
    email = typeof body.email === "string" ? body.email.trim() : "";
    source = typeof body.source === "string" ? body.source : "hero";
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!EMAIL.test(email)) {
    return Response.json(
      { ok: false, error: "Enter a valid email address." },
      { status: 422 },
    );
  }

  try {
    const row = await createLead(email, source);
    return Response.json({ ok: true, id: row?.id ?? null });
  } catch (error) {
    console.error("[leads] failed", error);
    return Response.json({ ok: false, error: "Could not save that." }, { status: 500 });
  }
}
