import { boolean, index, integer, jsonb, numeric, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const owners = pgTable("owners", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const offers = pgTable("offers", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => owners.id),
  marketplace: text("marketplace").notNull(),
  externalId: text("external_id"),
  title: text("title").notNull(),
  imageUrl: text("image_url"),
  priceCents: integer("price_cents").notNull(),
  oldPriceCents: integer("old_price_cents"),
  commissionRate: numeric("commission_rate", { precision: 6, scale: 2 }),
  rating: numeric("rating", { precision: 3, scale: 1 }),
  salesCount: integer("sales_count"),
  category: text("category").notNull().default("geral"),
  affiliateUrl: text("affiliate_url").notNull(),
  slug: text("slug").notNull(),
  score: integer("score").notNull().default(0),
  status: text("status").notNull().default("radar"),
  source: text("source").notNull().default("manual"),
  copy: text("copy"),
  couponCode: text("coupon_code"),
  couponPriceCents: integer("coupon_price_cents"),
  videoUrl: text("video_url"),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex("offers_owner_slug_unique").on(table.ownerId, table.slug),
  index("offers_status_score_idx").on(table.status, table.score),
  index("offers_external_idx").on(table.marketplace, table.externalId),
]);

export const channels = pgTable("channels", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => owners.id),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  destinationRef: text("destination_ref").notNull(),
  active: integer("active").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const publications = pgTable("publications", {
  id: uuid("id").defaultRandom().primaryKey(),
  offerId: uuid("offer_id").notNull().references(() => offers.id),
  channel: text("channel").notNull(),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("queued"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("publications_due_idx").on(table.status, table.scheduledAt)]);

export const clicks = pgTable("clicks", {
  id: uuid("id").defaultRandom().primaryKey(),
  offerId: uuid("offer_id").notNull().references(() => offers.id),
  channel: text("channel").notNull().default("direto"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("clicks_offer_idx").on(table.offerId, table.createdAt)]);

export const radarRuns = pgTable("radar_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  marketplace: text("marketplace").notNull(),
  keyword: text("keyword").notNull(),
  found: integer("found").notNull().default(0),
  inserted: integer("inserted").notNull().default(0),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const priceObservations = pgTable("price_observations", {
  id: uuid("id").defaultRandom().primaryKey(),
  offerId: uuid("offer_id").notNull().references(() => offers.id),
  priceCents: integer("price_cents").notNull(),
  observedAt: timestamp("observed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  ownerId: text("owner_id").notNull().references(() => owners.id),
  key: text("key").notNull(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [primaryKey({ columns: [table.ownerId, table.key] })]);

export const coupons = pgTable("coupons", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => owners.id),
  marketplace: text("marketplace").notNull(),
  code: text("code").notNull(),
  description: text("description").notNull().default(""),
  discountPercent: numeric("discount_percent", { precision: 6, scale: 2 }),
  discountCents: integer("discount_cents"),
  minPriceCents: integer("min_price_cents"),
  maxDiscountCents: integer("max_discount_cents"),
  category: text("category"),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scheduledMessages = pgTable("scheduled_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => owners.id),
  channel: text("channel").notNull(),
  text: text("text").notNull(),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("queued"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("scheduled_messages_due_idx").on(table.status, table.scheduledAt)]);

export const entryClicks = pgTable("entry_clicks", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => owners.id),
  source: text("source").notNull().default("direto"),
  destination: text("destination").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
