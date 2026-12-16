import { NextResponse } from "next/server";
import { searchShopeeOffers } from "@/lib/adapters/shopee";
import { isAdmin, isCronAuthorized } from "@/lib/auth";
import { env } from "@/lib/env";
import { applyBestCoupon, discountPercent } from "@/lib/offer-utils";
import { createOffer, getSettings, listCoupons, listOffers } from "@/lib/repository";

export async function POST(request: Request) {
  if (!(await isAdmin()) && !isCronAuthorized(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    const settings = await getSettings();
    const coupons = await listCoupons();
    const existing = await listOffers();
    const dedupSince = Date.now() - settings.dedupHours * 3_600_000;
    const known = new Set(existing
      .filter((offer) => new Date(offer.createdAt).getTime() >= dedupSince)
      .map((offer) => offer.externalId).filter(Boolean));
    let found = 0;
    let inserted = 0;
    for (const keyword of settings.keywords.length ? settings.keywords : env.shopeeKeywords) {
      const offers = await searchShopeeOffers(keyword, 20);
      found += offers.length;
      for (const offer of offers) {
        if (offer.externalId && known.has(offer.externalId)) continue;
        const title = offer.title.toLowerCase();
        if (settings.negativeWords.some((word) => word && title.includes(word.toLowerCase()))) continue;
        if (settings.minPriceCents && offer.priceCents < settings.minPriceCents) continue;
        if (settings.maxPriceCents && offer.priceCents > settings.maxPriceCents) continue;
        if (discountPercent(offer) < settings.minDiscountPercent) continue;
        if ((offer.commissionRate ?? 0) < settings.minCommissionRate) continue;
        const coupon = applyBestCoupon(offer, coupons);
        if (coupon) { offer.couponCode = coupon.code; offer.couponPriceCents = coupon.priceCents; }
        await createOffer(offer);
        if (offer.externalId) known.add(offer.externalId);
        inserted += 1;
      }
    }
    return NextResponse.json({ found, inserted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 503 },
    );
  }
}

export async function GET(request: Request) { return POST(request); }
