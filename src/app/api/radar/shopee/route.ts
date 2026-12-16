import { NextResponse } from "next/server";
import { searchShopeeOffers } from "@/lib/adapters/shopee";
import { isAdmin, isCronAuthorized } from "@/lib/auth";
import { env } from "@/lib/env";
import { createOffer, listOffers } from "@/lib/repository";

export async function POST(request: Request) {
  if (!(await isAdmin()) && !isCronAuthorized(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    const existing = await listOffers();
    const known = new Set(existing.map((offer) => offer.externalId).filter(Boolean));
    let found = 0;
    let inserted = 0;
    for (const keyword of env.shopeeKeywords) {
      const offers = await searchShopeeOffers(keyword, 20);
      found += offers.length;
      for (const offer of offers) {
        if (offer.externalId && known.has(offer.externalId)) continue;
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
