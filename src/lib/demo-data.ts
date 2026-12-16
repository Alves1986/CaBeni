import { scoreOffer, slugify } from "./offer-utils";
import type { Click, Offer, Publication } from "./types";

function demoOffer(partial: Partial<Offer> & Pick<Offer, "id" | "title" | "priceCents" | "marketplace">): Offer {
  const base: Offer = {
    ownerId: "anderson",
    category: "casa",
    affiliateUrl: "https://example.com/oferta",
    slug: slugify(partial.title),
    score: 0,
    status: "radar",
    source: "manual",
    createdAt: new Date().toISOString(),
    ...partial,
  };
  base.score = scoreOffer(base);
  return base;
}

export const demoOffers: Offer[] = [
  demoOffer({ id: "demo-1", marketplace: "shopee", title: "Air fryer digital 5L com visor touch", priceCents: 24990, oldPriceCents: 42990, commissionRate: 12, category: "cozinha", status: "approved", source: "radar" }),
  demoOffer({ id: "demo-2", marketplace: "mercado-livre", title: "Fone bluetooth com cancelamento de ruído", priceCents: 12990, oldPriceCents: 21990, commissionRate: 8, category: "tech", status: "scheduled" }),
  demoOffer({ id: "demo-3", marketplace: "shopee", title: "Kit organizador de gaveta com 12 peças", priceCents: 3490, oldPriceCents: 7990, commissionRate: 15, category: "casa", status: "radar", source: "radar" }),
  demoOffer({ id: "demo-4", marketplace: "shopee", title: "Escova secadora modeladora 3 em 1", priceCents: 8990, oldPriceCents: 16990, commissionRate: 10, category: "beleza", status: "radar", source: "radar" }),
];

export const demoPublications: Publication[] = [
  { id: "pub-1", offerId: "demo-2", channel: "whatsapp", scheduledAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(), status: "queued" },
  { id: "pub-2", offerId: "demo-2", channel: "telegram", scheduledAt: new Date(Date.now() + 65 * 60 * 1000).toISOString(), status: "queued" },
];

export const demoClicks: Click[] = Array.from({ length: 37 }, (_, i) => ({
  id: `click-${i}`,
  offerId: i % 2 ? "demo-1" : "demo-2",
  channel: i % 3 ? "whatsapp" : "telegram",
  createdAt: new Date(Date.now() - i * 3600_000).toISOString(),
}));
