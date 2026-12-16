import { NextResponse } from "next/server";
import { findOfferBySlug, recordClick } from "@/lib/repository";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const offer = await findOfferBySlug(slug);
  if (!offer) return NextResponse.json({ error: "Oferta não encontrada" }, { status: 404 });
  const channel = new URL(request.url).searchParams.get("c") ?? "direto";
  await recordClick(offer.id, channel).catch(() => undefined);
  return NextResponse.redirect(offer.affiliateUrl, 302);
}
