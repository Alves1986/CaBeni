import { NextResponse } from "next/server";
import { z } from "zod";
import { configuredChannels } from "@/lib/adapters/channels";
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
    const channels = configuredChannels();
    if (channels.length === 0) {
      return NextResponse.json(
        { error: "Nenhum canal ligado ainda. Liga o WhatsApp ou o Telegram antes de agendar — a oferta continua no Radar." },
        { status: 409 },
      );
    }
    const publications = await listPublications();
    if (publications.some((pub) => pub.offerId === id && pub.status === "queued")) {
      return NextResponse.json({ error: "Essa oferta já está agendada na fila." }, { status: 409 });
    }
    const settings = await getSettings();
    const queued = publications.filter((pub) => pub.status === "queued");
    const lastQueued = queued.reduce((max, pub) => Math.max(max, new Date(pub.scheduledAt).getTime()), 0);
    const jitter = Math.floor(Math.random() * Math.max(0, settings.jitterMinutes) * 60_000);
    const base = Math.max(Date.now() + 5 * 60_000, lastQueued + settings.intervalMinutes * 60_000);
    await scheduleOffer(id, channels, new Date(base + jitter));
    return NextResponse.json({ ok: true, channels });
  }
  return NextResponse.json({ ok: true });
}
