import type { Offer } from "./types";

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

export function buildCopy(offer: Offer, shortUrl: string): string {
  if (offer.copy?.trim()) return offer.copy.replaceAll("{link}", shortUrl);
  const discount = discountPercent(offer);
  const lines = [
    `🔥 ${offer.title}`,
    "",
    offer.oldPriceCents && discount > 0
      ? `💰 De ${formatBRL(offer.oldPriceCents)} por ${formatBRL(offer.priceCents)} (${discount}% OFF)`
      : `💰 ${formatBRL(offer.priceCents)}`,
    "",
    `👉 ${shortUrl}`,
    "",
    "Link de afiliado: você não paga nada a mais e ajuda o CaBeni a continuar garimpando. Preço e estoque podem mudar.",
  ];
  return lines.join("\n");
}
