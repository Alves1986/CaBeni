import { discountPercent, formatBRL } from "@/lib/offer-utils";
import type { Offer } from "@/lib/types";

export function formatSales(count?: number): string | undefined {
  if (!count) return undefined;
  if (count >= 1_000_000) return `+${(count / 1_000_000).toLocaleString("pt-BR")}M vendidos`;
  if (count >= 1_000) return `+${Math.round(count / 1_000)} mil vendidos`;
  return `${count} vendidos`;
}

/** Texto de venda pronto para compartilhar a oferta no WhatsApp. */
export function whatsappShareUrl(offer: Offer): string {
  const discount = discountPercent(offer);
  const lines = [
    `🔥 *${offer.title}*`,
    discount > 0 && offer.oldPriceCents
      ? `De ${formatBRL(offer.oldPriceCents)} por *${formatBRL(offer.priceCents)}* (-${discount}%)`
      : `Por apenas *${formatBRL(offer.priceCents)}*`,
  ];
  if (offer.rating || offer.salesCount) {
    lines.push(
      `⭐ ${offer.rating?.toLocaleString("pt-BR") ?? ""}${offer.salesCount ? ` · ${formatSales(offer.salesCount)}` : ""}`.trim(),
    );
  }
  if (offer.couponCode && offer.couponPriceCents) {
    lines.push(`🎟️ Com o cupom *${offer.couponCode}*: ${formatBRL(offer.couponPriceCents)}`);
  }
  lines.push(`👉 Garante o seu: https://cabeni.vercel.app/o/${offer.slug}?c=whatsapp`);
  lines.push(`_Achado conferido na loja CaBeni — preço pode mudar no marketplace._`);
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function OfferCard({ offer, admin = false }: { offer: Offer; admin?: boolean }) {
  const discount = discountPercent(offer);
  const commissionCents = offer.commissionRate
    ? Math.round((offer.priceCents * offer.commissionRate) / 100)
    : undefined;
  const sales = formatSales(offer.salesCount);
  return (
    <article className="card offer-card">
      <div className="offer-image">
        {offer.imageUrl ? <img src={offer.imageUrl} alt="" /> : <span>🛍️</span>}
        {discount > 0 ? <span className="offer-badge discount">-{discount}%</span> : null}
        <span className="offer-badge marketplace">
          {offer.marketplace === "shopee" ? "Shopee" : "Mercado Livre"}
        </span>
      </div>
      <span className="offer-category">{offer.category}</span>
      <h3>{offer.title}</h3>
      {offer.rating || sales ? (
        <div className="offer-meta">
          <span>{offer.rating ? `⭐ ${offer.rating.toLocaleString("pt-BR")}` : ""}</span>
          <span>{sales ?? ""}</span>
        </div>
      ) : null}
      <div>
        {offer.oldPriceCents ? <span className="old-price">{formatBRL(offer.oldPriceCents)}</span> : null}
        <span className="price">{formatBRL(offer.priceCents)}</span>
      </div>
      {offer.oldPriceCents && offer.oldPriceCents > offer.priceCents ? (
        <span className="offer-saving">economia de {formatBRL(offer.oldPriceCents - offer.priceCents)}</span>
      ) : null}
      {commissionCents ? (
        <div className="commission-strip">
          <span>COMISSÃO</span>
          <strong>{formatBRL(commissionCents)}</strong>
        </div>
      ) : null}
      {offer.couponCode && offer.couponPriceCents ? (
        <p className="notice success" style={{ margin: 0 }}>
          🎟️ Com o cupom <strong>{offer.couponCode}</strong>: {formatBRL(offer.couponPriceCents)}
        </p>
      ) : null}
      {admin ? (
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>
          Nota <span className="score">{offer.score}/100</span> · status {offer.status}
        </p>
      ) : (
        <>
          <a className="button" href={`/o/${offer.slug}?c=loja`} target="_blank" rel="noreferrer">
            Pegar oferta →
          </a>
          <a
            className="button whatsapp-share"
            href={whatsappShareUrl(offer)}
            target="_blank"
            rel="noreferrer"
          >
            💬 Compartilhar no WhatsApp
          </a>
        </>
      )}
    </article>
  );
}
