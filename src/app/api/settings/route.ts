import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/repository";

const schema = z.object({
  keywords: z.array(z.string()).max(30),
  negativeWords: z.array(z.string()).max(50),
  minPriceCents: z.number().int().min(0),
  maxPriceCents: z.number().int().min(0),
  minDiscountPercent: z.number().min(0).max(100),
  minCommissionRate: z.number().min(0).max(100),
  dedupHours: z.number().int().min(1).max(720),
  sendWindowStart: z.string().regex(/^\d{2}:\d{2}$/),
  sendWindowEnd: z.string().regex(/^\d{2}:\d{2}$/),
  intervalMinutes: z.number().int().min(1).max(1440),
  jitterMinutes: z.number().int().min(0).max(120),
  brandOnImage: z.boolean(),
  copyTemplate: z.string().max(2000),
  hiddenPlatforms: z.array(z.enum(["shopee", "mercado-livre", "amazon", "magalu"])).max(4).optional(),
});

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  return NextResponse.json({ settings: await getSettings() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Configuração inválida" }, { status: 400 });
  await saveSettings({ ...(await getSettings()), ...parsed.data });
  return NextResponse.json({ ok: true });
}
