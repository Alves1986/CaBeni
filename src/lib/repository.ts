import { randomUUID } from "crypto";
import { and, desc, eq, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { demoClicks, demoOffers, demoPublications } from "./demo-data";
import { clicks, coupons, entryClicks, offers, publications, scheduledMessages, settings } from "./db/schema";
import { env } from "./env";
import { scoreOffer, slugify } from "./offer-utils";
import { DEFAULT_SETTINGS, type AutomationSettings, type ChannelKind, type Click, type Coupon, type Offer, type OfferStatus, type Publication, type ScheduledMessage } from "./types";

type Store = { offers: Offer[]; publications: Publication[]; clicks: Click[]; coupons: Coupon[]; messages: ScheduledMessage[]; settings?: AutomationSettings; entryClicks: number };
const globalStore = globalThis as typeof globalThis & { __cabeniStore?: Store };
const store: Store = globalStore.__cabeniStore ??= {
  offers: structuredClone(demoOffers),
  publications: structuredClone(demoPublications),
  clicks: structuredClone(demoClicks),
  coupons: [],
  messages: [],
  entryClicks: 0,
};

let db: ReturnType<typeof drizzle> | null = null;
function getDb() {
  if (!env.databaseUrl) return null;
  db ??= drizzle(postgres(env.databaseUrl, { prepare: false }));
  return db;
}

function mapOffer(row: typeof offers.$inferSelect): Offer {
  return {
    id: row.id,
    ownerId: row.ownerId,
    marketplace: row.marketplace as Offer["marketplace"],
    externalId: row.externalId ?? undefined,
    title: row.title,
    imageUrl: row.imageUrl ?? undefined,
    priceCents: row.priceCents,
    oldPriceCents: row.oldPriceCents ?? undefined,
    commissionRate: row.commissionRate ? Number(row.commissionRate) : undefined,
    rating: row.rating ? Number(row.rating) : undefined,
    salesCount: row.salesCount ?? undefined,
    category: row.category,
    affiliateUrl: row.affiliateUrl,
    slug: row.slug,
    score: row.score,
    status: row.status as OfferStatus,
    source: row.source as Offer["source"],
    copy: row.copy ?? undefined,
    couponCode: row.couponCode ?? undefined,
    couponPriceCents: row.couponPriceCents ?? undefined,
    videoUrl: row.videoUrl ?? undefined,
    validUntil: row.validUntil?.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listOffers(): Promise<Offer[]> {
  const database = getDb();
  if (!database) return [...store.offers].sort((a, b) => b.score - a.score);
  const rows = await database.select().from(offers).orderBy(desc(offers.score), desc(offers.createdAt));
  return rows.map(mapOffer);
}

export async function findOfferBySlug(slug: string): Promise<Offer | null> {
  const database = getDb();
  if (!database) return store.offers.find((offer) => offer.slug === slug) ?? null;
  const rows = await database.select().from(offers).where(eq(offers.slug, slug)).limit(1);
  return rows[0] ? mapOffer(rows[0]) : null;
}

export interface NewOfferInput {
  marketplace: Offer["marketplace"];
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
  source: Offer["source"];
  copy?: string;
  couponCode?: string;
  couponPriceCents?: number;
  videoUrl?: string;
}

export async function createOffer(input: NewOfferInput): Promise<Offer> {
  const slugBase = slugify(input.title);
  const existing = await listOffers();
  const slug = existing.some((offer) => offer.slug === slugBase)
    ? `${slugBase}-${randomUUID().slice(0, 6)}`
    : slugBase;
  const offer: Offer = {
    id: randomUUID(),
    ownerId: "anderson",
    slug,
    score: scoreOffer(input),
    status: input.source === "radar" ? "radar" : "approved",
    createdAt: new Date().toISOString(),
    ...input,
  };
  const database = getDb();
  if (!database) {
    store.offers.unshift(offer);
    return offer;
  }
  const [row] = await database.insert(offers).values({
    ownerId: offer.ownerId,
    marketplace: offer.marketplace,
    externalId: offer.externalId,
    title: offer.title,
    imageUrl: offer.imageUrl,
    priceCents: offer.priceCents,
    oldPriceCents: offer.oldPriceCents,
    commissionRate: offer.commissionRate?.toString(),
    rating: offer.rating?.toString(),
    salesCount: offer.salesCount,
    category: offer.category,
    affiliateUrl: offer.affiliateUrl,
    slug: offer.slug,
    score: offer.score,
    status: offer.status,
    source: offer.source,
    copy: offer.copy,
    couponCode: offer.couponCode,
    couponPriceCents: offer.couponPriceCents,
    videoUrl: offer.videoUrl,
  }).returning();
  return mapOffer(row);
}

export async function updateOfferStatus(id: string, status: OfferStatus): Promise<void> {
  const database = getDb();
  if (!database) {
    const offer = store.offers.find((item) => item.id === id);
    if (offer) offer.status = status;
    return;
  }
  await database.update(offers).set({ status, updatedAt: new Date() }).where(eq(offers.id, id));
}

export async function updateOfferPrice(
  id: string,
  priceCents: number,
  oldPriceCents?: number,
): Promise<void> {
  const database = getDb();
  if (!database) {
    const offer = store.offers.find((item) => item.id === id);
    if (offer) {
      offer.priceCents = priceCents;
      offer.oldPriceCents = oldPriceCents;
    }
    return;
  }
  await database
    .update(offers)
    .set({ priceCents, oldPriceCents: oldPriceCents ?? null, updatedAt: new Date() })
    .where(eq(offers.id, id));
}

export async function scheduleOffer(id: string, channels: ChannelKind[], firstAt: Date): Promise<Publication[]> {
  const created: Publication[] = channels.map((channel, index) => ({
    id: randomUUID(),
    offerId: id,
    channel,
    scheduledAt: new Date(firstAt.getTime() + index * 5 * 60_000).toISOString(),
    status: "queued",
  }));
  const database = getDb();
  if (!database) {
    store.publications.push(...created);
  } else {
    await database.insert(publications).values(created.map((pub) => ({
      offerId: pub.offerId,
      channel: pub.channel,
      scheduledAt: new Date(pub.scheduledAt),
      status: pub.status,
    })));
  }
  await updateOfferStatus(id, "scheduled");
  return created;
}

export async function listPublications(): Promise<Publication[]> {
  const database = getDb();
  if (!database) return [...store.publications].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const rows = await database.select().from(publications).orderBy(publications.scheduledAt);
  return rows.map((row) => ({
    id: row.id,
    offerId: row.offerId,
    channel: row.channel as ChannelKind,
    scheduledAt: row.scheduledAt.toISOString(),
    status: row.status as Publication["status"],
    sentAt: row.sentAt?.toISOString(),
    error: row.error ?? undefined,
  }));
}

export async function duePublications(now = new Date()): Promise<Publication[]> {
  const database = getDb();
  if (!database) {
    return store.publications.filter((pub) => pub.status === "queued" && new Date(pub.scheduledAt) <= now);
  }
  const rows = await database.select().from(publications)
    .where(and(eq(publications.status, "queued"), lte(publications.scheduledAt, now)));
  return rows.map((row) => ({
    id: row.id, offerId: row.offerId, channel: row.channel as ChannelKind,
    scheduledAt: row.scheduledAt.toISOString(), status: "queued",
  }));
}

export async function markPublication(id: string, status: "sent" | "failed", error?: string): Promise<void> {
  const database = getDb();
  if (!database) {
    const pub = store.publications.find((item) => item.id === id);
    if (pub) { pub.status = status; pub.sentAt = status === "sent" ? new Date().toISOString() : undefined; pub.error = error; }
    return;
  }
  await database.update(publications)
    .set({ status, sentAt: status === "sent" ? new Date() : null, error })
    .where(eq(publications.id, id));
}

export async function recordClick(offerId: string, channel: string): Promise<void> {
  const database = getDb();
  if (!database) {
    store.clicks.unshift({ id: randomUUID(), offerId, channel, createdAt: new Date().toISOString() });
    return;
  }
  // Ofertas de demonstração não existem no banco real.
  if (!/^[0-9a-f-]{36}$/i.test(offerId)) return;
  await database.insert(clicks).values({ offerId, channel });
}

export async function listClicks(): Promise<Click[]> {
  const database = getDb();
  if (!database) return store.clicks;
  const rows = await database.select().from(clicks).orderBy(desc(clicks.createdAt)).limit(1000);
  return rows.map((row) => ({ id: row.id, offerId: row.offerId, channel: row.channel, createdAt: row.createdAt.toISOString() }));
}

export async function getSettings(): Promise<AutomationSettings> {
  const database = getDb();
  if (!database) return store.settings ?? DEFAULT_SETTINGS;
  const rows = await database.select().from(settings)
    .where(and(eq(settings.ownerId, "anderson"), eq(settings.key, "automation"))).limit(1);
  return { ...DEFAULT_SETTINGS, ...((rows[0]?.value as Partial<AutomationSettings>) ?? {}) };
}

export async function saveSettings(value: AutomationSettings): Promise<void> {
  const database = getDb();
  if (!database) { store.settings = value; return; }
  await database.insert(settings)
    .values({ ownerId: "anderson", key: "automation", value })
    .onConflictDoUpdate({ target: [settings.ownerId, settings.key], set: { value, updatedAt: new Date() } });
}

function mapCoupon(row: typeof coupons.$inferSelect): Coupon {
  return {
    id: row.id, ownerId: row.ownerId, marketplace: row.marketplace as Coupon["marketplace"],
    code: row.code, description: row.description,
    discountPercent: row.discountPercent ? Number(row.discountPercent) : undefined,
    discountCents: row.discountCents ?? undefined,
    minPriceCents: row.minPriceCents ?? undefined,
    maxDiscountCents: row.maxDiscountCents ?? undefined,
    category: row.category ?? undefined,
    validUntil: row.validUntil?.toISOString(),
    active: row.active, createdAt: row.createdAt.toISOString(),
  };
}

export async function listCoupons(): Promise<Coupon[]> {
  const database = getDb();
  if (!database) return store.coupons;
  const rows = await database.select().from(coupons).orderBy(desc(coupons.createdAt));
  return rows.map(mapCoupon);
}

export async function createCoupon(input: Omit<Coupon, "id" | "ownerId" | "createdAt" | "active">): Promise<Coupon> {
  const coupon: Coupon = { ...input, id: randomUUID(), ownerId: "anderson", active: true, createdAt: new Date().toISOString() };
  const database = getDb();
  if (!database) { store.coupons.unshift(coupon); return coupon; }
  const [row] = await database.insert(coupons).values({
    ownerId: "anderson", marketplace: input.marketplace, code: input.code, description: input.description,
    discountPercent: input.discountPercent?.toString(), discountCents: input.discountCents,
    minPriceCents: input.minPriceCents, maxDiscountCents: input.maxDiscountCents,
    category: input.category, validUntil: input.validUntil ? new Date(input.validUntil) : null,
  }).returning();
  return mapCoupon(row);
}

export async function deleteCoupon(id: string): Promise<void> {
  const database = getDb();
  if (!database) { store.coupons = store.coupons.filter((c) => c.id !== id); return; }
  await database.delete(coupons).where(eq(coupons.id, id));
}

function mapMessage(row: typeof scheduledMessages.$inferSelect): ScheduledMessage {
  return {
    id: row.id, ownerId: row.ownerId, channel: row.channel as ChannelKind, text: row.text,
    scheduledAt: row.scheduledAt.toISOString(), status: row.status as ScheduledMessage["status"],
    sentAt: row.sentAt?.toISOString(), error: row.error ?? undefined,
  };
}

export async function listScheduledMessages(): Promise<ScheduledMessage[]> {
  const database = getDb();
  if (!database) return [...store.messages].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const rows = await database.select().from(scheduledMessages).orderBy(scheduledMessages.scheduledAt);
  return rows.map(mapMessage);
}

export async function createScheduledMessage(channel: ChannelKind, text: string, scheduledAt: Date): Promise<ScheduledMessage> {
  const message: ScheduledMessage = {
    id: randomUUID(), ownerId: "anderson", channel, text,
    scheduledAt: scheduledAt.toISOString(), status: "queued",
  };
  const database = getDb();
  if (!database) { store.messages.push(message); return message; }
  const [row] = await database.insert(scheduledMessages)
    .values({ ownerId: "anderson", channel, text, scheduledAt }).returning();
  return mapMessage(row);
}

export async function dueScheduledMessages(now = new Date()): Promise<ScheduledMessage[]> {
  const database = getDb();
  if (!database) return store.messages.filter((m) => m.status === "queued" && new Date(m.scheduledAt) <= now);
  const rows = await database.select().from(scheduledMessages)
    .where(and(eq(scheduledMessages.status, "queued"), lte(scheduledMessages.scheduledAt, now)));
  return rows.map(mapMessage);
}

export async function markScheduledMessage(id: string, status: "sent" | "failed", error?: string): Promise<void> {
  const database = getDb();
  if (!database) {
    const message = store.messages.find((m) => m.id === id);
    if (message) { message.status = status; message.error = error; message.sentAt = status === "sent" ? new Date().toISOString() : undefined; }
    return;
  }
  await database.update(scheduledMessages)
    .set({ status, sentAt: status === "sent" ? new Date() : null, error })
    .where(eq(scheduledMessages.id, id));
}

export async function recordEntryClick(source: string, destination: string): Promise<void> {
  const database = getDb();
  if (!database) { store.entryClicks += 1; return; }
  await database.insert(entryClicks).values({ ownerId: "anderson", source, destination });
}

export async function countEntryClicks(): Promise<number> {
  const database = getDb();
  if (!database) return store.entryClicks;
  const rows = await database.select({ id: entryClicks.id }).from(entryClicks).limit(10000);
  return rows.length;
}
