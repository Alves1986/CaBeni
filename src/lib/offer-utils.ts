import type { Coupon, Offer } from "./types";

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "oferta";
}

export function discountPercent(offer: Pick<Offer, "priceCents" | "oldPriceCents">): number {
  if (!offer.oldPriceCents || offer.oldPriceCents <= offer.priceCents) return 0;
  return Math.round((1 - offer.priceCents / offer.oldPriceCents) * 100);
}

/** Nota 0-100 para curadoria: desconto pesa mais, comissão e preço acessível ajudam. */
export function scoreOffer(input: {
  priceCents: number;
  oldPriceCents?: number;
  commissionRate?: number;
}): number {
  const discount = discountPercent(input);
  const commission = Math.min(input.commissionRate ?? 0, 30);
  const priceBonus = input.priceCents <= 5000 ? 15 : input.priceCents <= 15000 ? 10 : input.priceCents <= 30000 ? 5 : 0;
  return Math.max(0, Math.min(100, Math.round(discount * 1.6 + commission * 1.2 + priceBonus)));
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Melhor cupom aplicável: confere marketplace, categoria, mínimo e validade. */
export function applyBestCoupon(
  offer: Pick<Offer, "marketplace" | "category" | "priceCents">,
  coupons: Coupon[],
  now = new Date(),
): { code: string; priceCents: number } | null {
  let best: { code: string; priceCents: number } | null = null;
  for (const coupon of coupons) {
    if (!coupon.active || coupon.marketplace !== offer.marketplace) continue;
    if (coupon.category && coupon.category.toLowerCase() !== offer.category.toLowerCase()) continue;
    if (coupon.minPriceCents && offer.priceCents < coupon.minPriceCents) continue;
    if (coupon.validUntil && new Date(coupon.validUntil) < now) continue;
    let discount = coupon.discountCents ?? 0;
    if (coupon.discountPercent) discount = Math.max(discount, Math.round(offer.priceCents * coupon.discountPercent / 100));
    if (coupon.maxDiscountCents) discount = Math.min(discount, coupon.maxDiscountCents);
    if (discount <= 0) continue;
    const priceCents = Math.max(0, offer.priceCents - discount);
    if (!best || priceCents < best.priceCents) best = { code: coupon.code, priceCents };
  }
  return best;
}

export function renderTemplate(template: string, offer: Offer, shortUrl: string): string {
  const discount = discountPercent(offer);
  const couponBlock = offer.couponCode && offer.couponPriceCents
    ? `🎟️ Com o cupom ${offer.couponCode}: ${formatBRL(offer.couponPriceCents)}`
    : "";
  return template
    .replaceAll("{titulo}", offer.title)
    .replaceAll("{preco}", formatBRL(offer.priceCents))
    .replaceAll("{preco_antigo}", offer.oldPriceCents ? formatBRL(offer.oldPriceCents) : "")
    .replaceAll("{desconto}", discount > 0 ? `${discount}% OFF` : "")
    .replaceAll("{cupom}", offer.couponCode ?? "")
    .replaceAll("{preco_cupom}", offer.couponPriceCents ? formatBRL(offer.couponPriceCents) : "")
    .replaceAll("{bloco_cupom}", couponBlock)
    .replaceAll("{categoria}", offer.category)
    .replaceAll("{canal}", "CaBeni Achadinhos")
    .replaceAll("{link}", shortUrl)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function buildCopy(offer: Offer, shortUrl: string, template = ""): string {
  if (offer.copy?.trim()) return renderTemplate(offer.copy, offer, shortUrl);
  if (template.trim()) return renderTemplate(template, offer, shortUrl);
  const discount = discountPercent(offer);
  const lines = [
    `🔥 ${offer.title}`,
    "",
    offer.oldPriceCents && discount > 0
      ? `💰 De ${formatBRL(offer.oldPriceCents)} por ${formatBRL(offer.priceCents)} (${discount}% OFF)`
      : `💰 ${formatBRL(offer.priceCents)}`,
  ];
  if (offer.couponCode && offer.couponPriceCents) {
    lines.push(`🎟️ Com o cupom ${offer.couponCode}: ${formatBRL(offer.couponPriceCents)}`);
  }
  lines.push(
    "",
    `👉 ${shortUrl}`,
    "",
    "Link de afiliado: você não paga nada a mais e ajuda o CaBeni a continuar garimpando. Preço e estoque podem mudar.",
  );
  return lines.join("\n");
}
