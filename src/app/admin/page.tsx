import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { integrationStatus } from "@/lib/env";
import { formatBRL } from "@/lib/offer-utils";
import { countEntryClicks, listClicks, listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [offers, publications, clicks, entryClicks] = await Promise.all([
    listOffers(), listPublications(), listClicks(), countEntryClicks(),
  ]);
  const naLoja = offers.filter((offer) => ["approved", "scheduled", "published"].includes(offer.status));
  const radar = offers.filter((offer) => offer.status === "radar");
  const queued = publications.filter((pub) => pub.status === "queued");
  const now = Date.now();
  const clicksHoje = clicks.filter((click) => now - new Date(click.createdAt).getTime() < 24 * 60 * 60 * 1000).length;
  const clicks7d = clicks.filter((click) => now - new Date(click.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000).length;

  const clickCount = new Map<string, number>();
  for (const click of clicks) clickCount.set(click.offerId, (clickCount.get(click.offerId) ?? 0) + 1);
  const topClicados = [...offers]
    .map((offer) => ({ offer, clicks: clickCount.get(offer.id) ?? 0 }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5);
  const topVendas = [...naLoja].sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0)).slice(0, 5);

  return (
    <AdminShell title="Dashboard da loja">
      <div className="stats">
        <div className="card stat"><strong>{naLoja.length}</strong><span className="muted">produtos na loja</span></div>
        <div className="card stat"><strong>{clicksHoje}</strong><span className="muted">cliques nas últimas 24h</span></div>
        <div className="card stat"><strong>{clicks7d}</strong><span className="muted">cliques em 7 dias</span></div>
        <div className="card stat"><strong>{clicks.length}</strong><span className="muted">cliques totais capturados</span></div>
        <div className="card stat"><strong>{entryClicks}</strong><span className="muted">entradas pelo link inteligente</span></div>
        <div className="card stat"><strong>{queued.length}</strong><span className="muted">publicações na fila</span></div>
      </div>

      <div className="grid two">
        <section className="card">
          <h2>Mais clicados</h2>
          {topClicados.every((item) => item.clicks === 0) ? (
            <p className="muted">Nenhum clique ainda. Assim que alguém clicar num produto da loja ou do grupo, aparece aqui em tempo real.</p>
          ) : (
            topClicados.map(({ offer, clicks: total }) => (
              <p key={offer.id} className="muted">
                <strong>{total} cliques</strong> · {offer.title} · {formatBRL(offer.priceCents)}
              </p>
            ))
          )}
          <div className="actions">
            <Link className="button ghost" href="/admin/resultados">Ver cliques por produto</Link>
          </div>
        </section>

        <section className="card">
          <h2>Destaques de vendas da loja</h2>
          {topVendas.map((offer) => (
            <p key={offer.id} className="muted">
              <strong>nota {offer.score}</strong> · {offer.title} · {formatBRL(offer.priceCents)}
            </p>
          ))}
          <div className="actions">
            <Link className="button" href="/admin/produtos">Gerenciar produtos</Link>
            <Link className="button ghost" href="/loja">Ver a loja</Link>
          </div>
        </section>
      </div>

      <div className="grid two" style={{ marginTop: 18 }}>
        <section className="card">
          <h2>Curadoria</h2>
          <p className="muted">
            {radar.length > 0
              ? `${radar.length} ofertas aguardando sua decisão.`
              : "Nenhuma oferta aguardando decisão. Colete novas ou cole um link de compartilhamento."}
          </p>
          <div className="actions">
            <Link className="button ghost" href="/admin/radar">Abrir curadoria</Link>
            <Link className="button ghost" href="/admin/nova-oferta">+ Novo produto</Link>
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
    </AdminShell>
  );
}
