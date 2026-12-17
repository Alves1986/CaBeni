import Link from "next/link";
import { OfferCard, formatSales, whatsappShareUrl } from "@/components/OfferCard";
import { env } from "@/lib/env";
import { discountPercent, formatBRL } from "@/lib/offer-utils";
import { listOffers } from "@/lib/repository";
import type { Offer } from "@/lib/types";

export const dynamic = "force-dynamic";

function Shelf({ title, offers, href }: { title: string; offers: Offer[]; href: string }) {
  if (offers.length === 0) return null;
  return (
    <section className="section">
      <div className="radar-sort">
        <h2 style={{ margin: 0 }}>{title}</h2>
        <Link href={href}>Ver todos →</Link>
      </div>
      <div className="grid">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const offers = (await listOffers()).filter((offer) =>
    ["approved", "scheduled", "published"].includes(offer.status),
  );
  const hero = [...offers].sort((a, b) => b.score - a.score)[0];
  const used = new Set<string>(hero ? [hero.id] : []);
  const take = (sorted: Offer[], count: number) => {
    const picked = sorted.filter((offer) => !used.has(offer.id)).slice(0, count);
    picked.forEach((offer) => used.add(offer.id));
    return picked;
  };
  const maiorDesconto = take([...offers].sort((a, b) => discountPercent(b) - discountPercent(a)), 4);
  const maisVendidos = take([...offers].sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0)), 4);
  const ate100 = take(
    [...offers].filter((offer) => offer.priceCents <= 10000).sort((a, b) => b.score - a.score),
    4,
  );
  const melhores = take([...offers].sort((a, b) => b.score - a.score), 8);

  const categories = [...new Set(offers.map((offer) => offer.category))].map((category) => {
    const items = offers.filter((offer) => offer.category === category);
    return { category, count: items.length, image: items.find((offer) => offer.imageUrl)?.imageUrl };
  }).sort((a, b) => b.count - a.count);

  const avgDiscount = offers.length
    ? Math.round(offers.reduce((sum, offer) => sum + discountPercent(offer), 0) / offers.length)
    : 0;
  const today = new Date().toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo", day: "2-digit", month: "long",
  });
  const hasGroup = Boolean(env.whatsappGroupUrl || env.telegramChannelUrl);

  return (
    <main>
      <section className="hero-store">
        <div>
          <p className="eyebrow">achadinhos conferidos · {today}</p>
          <h1>{offers.length} ofertas que vendem bem, pelo menor preço.</h1>
          <p className="lead">
            Só entra produto com desconto real, avaliação alta e muita venda comprovada.
            Desconto médio de {avgDiscount}% — você clica e compra no Mercado Livre ou na Shopee.
          </p>
          <div className="actions">
            <Link className="button" href="/loja">Ver todos os achados</Link>
            {hasGroup ? (
              <Link className="button ghost" href="/entrar?origem=site">Receber no WhatsApp</Link>
            ) : null}
          </div>
        </div>
        {hero ? (
          <div className="hero-product">
            <span className="hero-product-tag">🏆 Achado do dia · -{discountPercent(hero)}%</span>
            {hero.imageUrl ? <img src={hero.imageUrl} alt="" /> : null}
            <strong>{hero.title}</strong>
            <span className="muted">
              {hero.rating ? `⭐ ${hero.rating.toLocaleString("pt-BR")} · ` : ""}
              {formatSales(hero.salesCount) ?? ""}
            </span>
            <span>
              {hero.oldPriceCents ? <span className="old-price">{formatBRL(hero.oldPriceCents)}</span> : null}
              <span className="price" style={{ fontSize: 30 }}>{formatBRL(hero.priceCents)}</span>
            </span>
            <a className="button" href={`/o/${hero.slug}?c=loja`} target="_blank" rel="noreferrer">
              Pegar oferta →
            </a>
            <a
              className="button whatsapp-share"
              href={whatsappShareUrl(hero)}
              target="_blank"
              rel="noreferrer"
            >
              💬 Compartilhar no WhatsApp
            </a>
          </div>
        ) : null}
      </section>

      <section className="section">
        <div className="category-grid">
          {categories.map(({ category, count, image }) => (
            <Link
              key={category}
              className="category-card"
              href={`/loja?categoria=${encodeURIComponent(category)}`}
            >
              {image ? <img src={image} alt="" /> : null}
              <span>{category}<small>{count} achados</small></span>
            </Link>
          ))}
        </div>
      </section>

      <Shelf title="💸 Maior desconto" offers={maiorDesconto} href="/loja?ordenar=discount" />
      <Shelf title="🔥 Mais vendidos" offers={maisVendidos} href="/loja?ordenar=sales" />
      <Shelf title="🪙 Até R$ 100" offers={ate100} href="/loja" />
      <Shelf title="⭐ Melhores achados de hoje" offers={melhores} href="/loja" />

      {hasGroup ? (
        <section className="section">
          <div className="card" style={{ textAlign: "center", padding: 28 }}>
            <h2 style={{ marginTop: 0 }}>Os melhores chegam no seu WhatsApp</h2>
            <p className="muted">Grupo só de ofertas conferidas, sem spam. Entra grátis, sai quando quiser.</p>
            <Link className="button" href="/entrar?origem=site">Entrar no grupo grátis</Link>
          </div>
        </section>
      ) : null}

      <p className="muted" style={{ fontSize: 13, paddingBottom: 28 }}>
        Preços conferidos automaticamente e sujeitos a mudança no marketplace.
        Links de afiliado: você não paga nada a mais e ajuda o CaBeni a continuar garimpando.
      </p>
    </main>
  );
}
