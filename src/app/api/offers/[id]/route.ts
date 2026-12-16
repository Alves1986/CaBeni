import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { scheduleOffer, updateOfferStatus } from "@/lib/repository";

const schema = z.object({ action: z.enum(["approve", "reject", "schedule"]) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
  const { id } = await params;

  if (parsed.data.action === "approve") await updateOfferStatus(id, "approved");
  if (parsed.data.action === "reject") await updateOfferStatus(id, "rejected");
  if (parsed.data.action === "schedule") {
    const firstAt = new Date(Date.now() + 15 * 60_000);
    await scheduleOffer(id, ["whatsapp", "telegram"], firstAt);
  }
  return NextResponse.json({ ok: true });
}
