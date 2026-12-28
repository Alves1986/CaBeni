import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { createCoupon, deleteCoupon, listCoupons } from "@/lib/repository";

const money = z.union([z.literal(""), z.string(), z.number()]).transform((value) => {
  if (value === "") return undefined;
  return Math.round(Number(String(value).replace(/\./g, "").replace(",", ".")) * 100);
});

const schema = z.object({
  marketplace: z.enum(["shopee", "mercado-livre", "amazon", "magalu"]),
  code: z.string().min(2),
  description: z.string().default(""),
  discountPercent: z.union([z.literal(""), z.coerce.number().min(0).max(100)]).optional(),
  minPrice: money.optional(),
  maxDiscount: money.optional(),
  category: z.string().optional(),
  validUntil: z.string().optional(),
});

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  return NextResponse.json({ coupons: await listCoupons() });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Cupom inválido" }, { status: 400 });
  const data = parsed.data;
  const coupon = await createCoupon({
    marketplace: data.marketplace,
    code: data.code.trim().toUpperCase(),
    description: data.description,
    discountPercent: data.discountPercent || undefined,
    minPriceCents: data.minPrice,
    maxDiscountCents: data.maxDiscount,
    category: data.category || undefined,
    validUntil: data.validUntil || undefined,
  });
  return NextResponse.json({ coupon }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
  await deleteCoupon(id);
  return NextResponse.json({ ok: true });
}
