import Link from "next/link";
import { OfferCard } from "@/components/OfferCard";
import { listOffers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const offers = (await listOffers()).filter((offer) =>
    ["approved", "scheduled", "published"].includes(offer.status),
  );
  return (
    <main>
      <section className="hero">
        <div>
          <p className="eyebrow">Garimpo diário de ofertas</p>
          <h1>Achadinhos bons, sem você perder tempo procurando.</h1>
          <p className="lead">
            O CaBeni garimpa ofertas na Shopee e no Mercado Livre, o Anderson cura
            as melhores e elas chegam no seu WhatsApp e Telegram com preço, desconto e link direto.
          </p>
          <div className="actions">
            <a className="button" href="#ofertas">Ver ofertas de hoje</a>
            <Link className="button secondary" href="/admin">Área do Anderson</Link>
          </div>
        </div>
        <div className="card">
          <span className="badge">Como funciona</span>
          <h2 style={{ marginTop: 14 }}>Curadoria de verdade</h2>
          <p className="muted">Nada de robô despejando qualquer promoção. Cada oferta passa por nota de desconto, comissão e preço antes de entrar no canal.</p>
          <p className="muted">Preço e estoque podem mudar rápido. Achou, gostou, garante logo.</p>
        </div>
      </section>

      <section className="section" id="ofertas">
        <p className="eyebrow">Selecionadas</p>
        <h2>Ofertas em destaque</h2>
        <div className="grid" style={{ marginTop: 20 }}>
          {offers.map((offer) => <OfferCard key={offer.id} offer={offer} />)}
        </div>
        {offers.length === 0 ? <div className="notice">Nenhuma oferta aprovada ainda. A curadoria de hoje já já aparece.</div> : null}
      </section>
    </main>
  );
}
