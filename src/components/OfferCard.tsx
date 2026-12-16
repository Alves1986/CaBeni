import { discountPercent, formatBRL } from "@/lib/offer-utils";
import type { Offer } from "@/lib/types";

export function OfferCard({ offer, admin = false }: { offer: Offer; admin?: boolean }) {
  const discount = discountPercent(offer);
  return (
    <article className="card offer-card">
      <div className="offer-image">
        {offer.imageUrl ? <img src={offer.imageUrl} alt="" /> : <span>🛍️</span>}
      </div>
      <div>
        <span className="badge">{offer.marketplace === "shopee" ? "Shopee" : "Mercado Livre"}</span>{" "}
        <span className="badge teal">{offer.category}</span>
      </div>
      <h3>{offer.title}</h3>
      <div>
        {offer.oldPriceCents ? <span className="old-price">{formatBRL(offer.oldPriceCents)}</span> : null}
        <span className="price">{formatBRL(offer.priceCents)}</span>
        {discount > 0 ? <strong style={{ color: "var(--brand-dark)" }}> {discount}% OFF</strong> : null}
      </div>
      {offer.couponCode && offer.couponPriceCents ? (
        <p className="notice success" style={{ margin: 0 }}>
          🎟️ Com o cupom <strong>{offer.couponCode}</strong>: {formatBRL(offer.couponPriceCents)}
        </p>
      ) : null}
      {admin ? (
        <p className="muted">
          Nota <span className="score">{offer.score}/100</span> · status {offer.status} · origem {offer.source}
          {offer.commissionRate ? ` · comissão ${offer.commissionRate}%` : ""}
        </p>
      ) : null}
      <a className="button" href={`/o/${offer.slug}?c=site`} target="_blank" rel="noreferrer">
        Ver oferta
      </a>
    </article>
  );
}
