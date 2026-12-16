import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { getSettings, listPublications, scheduleOffer, updateOfferStatus } from "@/lib/repository";

const schema = z.object({ action: z.enum(["approve", "reject", "schedule"]) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
  const { id } = await params;

  if (parsed.data.action === "approve") await updateOfferStatus(id, "approved");
  if (parsed.data.action === "reject") await updateOfferStatus(id, "rejected");
  if (parsed.data.action === "schedule") {
    const settings = await getSettings();
    const queued = (await listPublications()).filter((pub) => pub.status === "queued");
    const lastQueued = queued.reduce((max, pub) => Math.max(max, new Date(pub.scheduledAt).getTime()), 0);
    const jitter = Math.floor(Math.random() * Math.max(0, settings.jitterMinutes) * 60_000);
    const base = Math.max(Date.now() + 5 * 60_000, lastQueued + settings.intervalMinutes * 60_000);
    await scheduleOffer(id, ["whatsapp", "telegram"], new Date(base + jitter));
  }
  return NextResponse.json({ ok: true });
}
