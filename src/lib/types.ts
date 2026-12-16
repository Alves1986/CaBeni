export type Marketplace = "shopee" | "mercado-livre";
export type OfferStatus = "radar" | "approved" | "scheduled" | "published" | "rejected" | "expired";
export type ChannelKind = "whatsapp" | "telegram";

export interface Offer {
  id: string;
  ownerId: string;
  marketplace: Marketplace;
  externalId?: string;
  title: string;
  imageUrl?: string;
  priceCents: number;
  oldPriceCents?: number;
  commissionRate?: number;
  category: string;
  affiliateUrl: string;
  slug: string;
  score: number;
  status: OfferStatus;
  source: "radar" | "manual";
  copy?: string;
  validUntil?: string;
  createdAt: string;
}

export interface Publication {
  id: string;
  offerId: string;
  channel: ChannelKind;
  scheduledAt: string;
  status: "queued" | "sent" | "failed";
  sentAt?: string;
  error?: string;
}

export interface Click {
  id: string;
  offerId: string;
  channel: string;
  createdAt: string;
}
