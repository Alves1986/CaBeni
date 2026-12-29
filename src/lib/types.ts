export type Marketplace = "shopee" | "mercado-livre" | "amazon" | "magalu";

export const MARKETPLACES: Marketplace[] = ["mercado-livre", "shopee", "amazon", "magalu"];

export const MARKETPLACE_LABELS: Record<Marketplace, string> = {
  "mercado-livre": "Mercado Livre",
  shopee: "Shopee",
  amazon: "Amazon",
  magalu: "Magalu",
};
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
  rating?: number;
  salesCount?: number;
  category: string;
  affiliateUrl: string;
  slug: string;
  score: number;
  status: OfferStatus;
  source: "radar" | "manual";
  copy?: string;
  couponCode?: string;
  couponPriceCents?: number;
  videoUrl?: string;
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

export interface Coupon {
  id: string;
  ownerId: string;
  marketplace: Marketplace;
  code: string;
  description: string;
  discountPercent?: number;
  discountCents?: number;
  minPriceCents?: number;
  maxDiscountCents?: number;
  category?: string;
  validUntil?: string;
  active: boolean;
  createdAt: string;
}

export interface ScheduledMessage {
  id: string;
  ownerId: string;
  channel: ChannelKind;
  text: string;
  scheduledAt: string;
  status: "queued" | "sent" | "failed";
  sentAt?: string;
  error?: string;
}

export interface AutomationSettings {
  keywords: string[];
  negativeWords: string[];
  minPriceCents: number;
  maxPriceCents: number;
  minDiscountPercent: number;
  minCommissionRate: number;
  dedupHours: number;
  sendWindowStart: string;
  sendWindowEnd: string;
  intervalMinutes: number;
  jitterMinutes: number;
  brandOnImage: boolean;
  copyTemplate: string;
  hiddenPlatforms: Marketplace[];
}

export const DEFAULT_SETTINGS: AutomationSettings = {
  keywords: ["casa", "cozinha", "beleza", "tech"],
  negativeWords: [],
  minPriceCents: 0,
  maxPriceCents: 0,
  minDiscountPercent: 20,
  minCommissionRate: 0,
  dedupHours: 72,
  sendWindowStart: "08:00",
  sendWindowEnd: "22:00",
  intervalMinutes: 30,
  jitterMinutes: 7,
  brandOnImage: true,
  copyTemplate: "",
  hiddenPlatforms: [],
};
