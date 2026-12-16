import { AdminShell } from "@/components/AdminShell";
import { listClicks, listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const [offers, clicks, publications] = await Promise.all([listOffers(), listClicks(), listPublications()]);
  const byChannel = clicks.reduce<Record<string, number>>((acc, click) => {
    acc[click.channel] = (acc[click.channel] ?? 0) + 1;
    return acc;
  }, {});
  return (
    <AdminShell title="Resultados">
      <div className="stats">
        <div className="card stat"><strong>{clicks.length}</strong><span className="muted">cliques totais</span></div>
        <div className="card stat"><strong>{byChannel.whatsapp ?? 0}</strong><span className="muted">cliques do WhatsApp</span></div>
        <div className="card stat"><strong>{byChannel.telegram ?? 0}</strong><span className="muted">cliques do Telegram</span></div>
        <div className="card stat"><strong>{publications.filter((p) => p.status === "sent").length}</strong><span className="muted">publicações enviadas</span></div>
      </div>
      <section className="card">
        <h2>Cliques por oferta</h2>
        <table className="table">
          <thead><tr><th>Oferta</th><th>Loja</th><th>Status</th><th>Cliques</th></tr></thead>
          <tbody>
            {offers.map((offer) => (
              <tr key={offer.id}>
                <td>{offer.title}</td>
                <td>{offer.marketplace === "shopee" ? "Shopee" : "Mercado Livre"}</td>
                <td>{offer.status}</td>
                <td>{clicks.filter((click) => click.offerId === offer.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">Pedidos e comissão da Shopee entram pelo relatório da Open API, separados por sub ID de canal, quando a liberação sair.</p>
      </section>
    </AdminShell>
  );
}
