import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { createScheduledMessage, listScheduledMessages } from "@/lib/repository";

const schema = z.object({
  channel: z.enum(["whatsapp", "telegram", "ambos"]),
  text: z.string().min(2).max(2000),
  scheduledAt: z.string().min(10),
});

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  return NextResponse.json({ messages: await listScheduledMessages() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Mensagem inválida" }, { status: 400 });
  const when = new Date(parsed.data.scheduledAt);
  if (Number.isNaN(when.getTime())) return NextResponse.json({ error: "Data inválida" }, { status: 400 });
  const channels = parsed.data.channel === "ambos" ? ["whatsapp", "telegram"] as const : [parsed.data.channel];
  for (const channel of channels) await createScheduledMessage(channel, parsed.data.text, when);
  return NextResponse.json({ ok: true }, { status: 201 });
}
