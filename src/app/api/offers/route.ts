import { NextResponse } from "next/server";
import { z } from "zod";
import { affiliateLinkError } from "@/lib/affiliate-link";
import { isAdmin } from "@/lib/auth";
import { createOffer } from "@/lib/repository";

const money = z.union([z.string(), z.number()]).transform((value) => {
  const normalized = String(value).replace(/\./g, "").replace(",", ".");
  return Math.round(Number(normalized) * 100);
});

const schema = z.object({
  marketplace: z.enum(["shopee", "mercado-livre", "amazon", "magalu"]),
  title: z.string().min(3),
  affiliateUrl: z.string().url(),
  price: money.refine((value) => value > 0, "Preço inválido"),
  oldPrice: z.union([z.literal(""), money]).optional(),
  commissionRate: z.union([z.literal(""), z.coerce.number().min(0).max(100)]).optional(),
  category: z.string().min(1).default("geral"),
  imageUrl: z.union([z.literal(""), z.string().url()]).optional(),
  copy: z.string().optional(),
  couponCode: z.string().optional(),
  couponPrice: z.union([z.literal(""), money]).optional(),
});

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 400 });
  }
  const data = parsed.data;
  const linkError = affiliateLinkError(data.marketplace, data.affiliateUrl);
  if (linkError) return NextResponse.json({ error: linkError }, { status: 400 });
  const offer = await createOffer({
    marketplace: data.marketplace,
    title: data.title,
    affiliateUrl: data.affiliateUrl,
    priceCents: data.price,
    oldPriceCents: data.oldPrice || undefined,
    commissionRate: data.commissionRate || undefined,
    category: data.category,
    imageUrl: data.imageUrl || undefined,
    copy: data.copy || undefined,
    couponCode: data.couponCode || undefined,
    couponPriceCents: data.couponPrice || undefined,
    source: "manual",
  });
  return NextResponse.json({ offer }, { status: 201 });
}
