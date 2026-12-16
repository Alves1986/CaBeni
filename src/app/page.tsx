import Link from "next/link";
import { OfferCard } from "@/components/OfferCard";
import { env } from "@/lib/env";
import { listOffers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const offers = (await listOffers()).filter((offer) =>
    ["approved", "scheduled", "published"].includes(offer.status),
  );
  const destaques = [...offers]
    .sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0) || b.score - a.score)
    .slice(0, 4);
  const destaqueIds = new Set(destaques.map((offer) => offer.id));
  const melhores = [...offers]
    .filter((offer) => !destaqueIds.has(offer.id))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  const hasGroup = Boolean(env.whatsappGroupUrl || env.telegramChannelUrl);
  const categories = [...new Set(offers.map((offer) => offer.category))];

  return (
    <main>
      <section className="hero-clean">
        <p className="eyebrow">loja de achadinhos · curadoria conferida</p>
        <h1>Achadinhos que vendem bem, pelo menor preço.</h1>
        <p className="lead">
          Só entra produto com desconto real, avaliação alta e muita venda comprovada.
          Você clica, compra no Mercado Livre ou na Shopee e recebe em casa.
        </p>
        <div className="actions">
          <Link className="button" href="/loja">Ver todos os {offers.length} achados</Link>
          {hasGroup ? (
            <Link className="button ghost" href="/entrar?origem=site">Receber no WhatsApp</Link>
          ) : null}
        </div>
        <div className="radar-categories" style={{ marginTop: 18 }}>
          {categories.map((category) => (
            <Link key={category} className="radar-tab" href={`/loja?categoria=${encodeURIComponent(category)}`}>{category}</Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="radar-sort">
          <h2 style={{ margin: 0 }}>🔥 Destaques de vendas</h2>
          <Link href="/loja">Ver a loja inteira →</Link>
        </div>
        <div className="grid">
          {destaques.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="radar-sort">
          <h2 style={{ margin: 0 }}>Melhores achados de hoje</h2>
          <Link href="/loja">Filtrar por categoria e preço →</Link>
        </div>
        <div className="grid">
          {melhores.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>

      <section className="section">
        {hasGroup ? (
          <div className="card" style={{ textAlign: "center", padding: 28 }}>
            <h2 style={{ marginTop: 0 }}>Quer receber os melhores no WhatsApp?</h2>
            <p className="muted">
              Grupo só de ofertas conferidas, sem spam e sem conversa paralela.
              Você entra grátis e sai quando quiser.
            </p>
            <Link className="button" href="/entrar?origem=site">Entrar no grupo grátis</Link>
          </div>
        ) : null}
        <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>
          Preços conferidos automaticamente e sujeitos a mudança no marketplace.
          Links de afiliado: você não paga nada a mais e ajuda o CaBeni a continuar garimpando.
        </p>
      </section>
    </main>
  );
}
