import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { OfferActions } from "@/components/ClientActions";
import { OfferCard } from "@/components/OfferCard";
import { integrationStatus } from "@/lib/env";
import { listClicks, listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [offers, publications, clicks] = await Promise.all([listOffers(), listPublications(), listClicks()]);
  const radar = offers.filter((offer) => offer.status === "radar");
  const queued = publications.filter((pub) => pub.status === "queued");
  return (
    <AdminShell title="Hoje no CaBeni">
      <div className="stats">
        <div className="card stat"><strong>{radar.length}</strong><span className="muted">ofertas aguardando curadoria</span></div>
        <div className="card stat"><strong>{queued.length}</strong><span className="muted">publicações na fila</span></div>
        <div className="card stat"><strong>{clicks.length}</strong><span className="muted">cliques registrados</span></div>
        <div className="card stat"><strong>{offers.filter((o) => o.status === "published").length}</strong><span className="muted">ofertas publicadas</span></div>
      </div>

      <div className="grid two">
        <section className="card">
          <h2>Próximos passos</h2>
          <p className="muted">1. Curar as ofertas do radar ou colar um link do Mercado Livre.</p>
          <p className="muted">2. Agendar nos canais com espaçamento.</p>
          <p className="muted">3. Conferir cliques e comissão no fim do dia.</p>
          <div className="actions">
            <Link className="button" href="/admin/nova-oferta">Colar oferta</Link>
            <Link className="button ghost" href="/admin/radar">Abrir radar</Link>
          </div>
        </section>
        <section className="card">
          <h2>Integrações</h2>
          {integrationStatus().map((item) => (
            <p key={item.name} className="muted">
              <strong>{item.ready ? "✅" : "⏳"} {item.name}</strong><br />{item.hint}
            </p>
          ))}
        </section>
      </div>

      <section className="section">
        <h2>Curadoria rápida</h2>
        <div className="grid" style={{ marginTop: 18 }}>
          {radar.map((offer) => (
            <div key={offer.id}>
              <OfferCard offer={offer} admin />
              <OfferActions offerId={offer.id} />
            </div>
          ))}
        </div>
        {radar.length === 0 ? <div className="notice success">Radar limpo. Nenhuma oferta esperando decisão.</div> : null}
      </section>
    </AdminShell>
  );
}
