import { AdminShell } from "@/components/AdminShell";
import { formatBRL } from "@/lib/offer-utils";
import { countEntryClicks, listClicks, listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

const CHANNEL_LABEL: Record<string, string> = {
  loja: "Loja",
  site: "Site",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  direto: "Direto",
};

export default async function ResultsPage() {
  const [offers, clicks, publications, entryClicks] = await Promise.all([
    listOffers(), listClicks(), listPublications(), countEntryClicks(),
  ]);
  const byChannel = clicks.reduce<Record<string, number>>((acc, click) => {
    acc[click.channel] = (acc[click.channel] ?? 0) + 1;
    return acc;
  }, {});
  const clickCount = new Map<string, number>();
  const lastClick = new Map<string, string>();
  for (const click of clicks) {
    clickCount.set(click.offerId, (clickCount.get(click.offerId) ?? 0) + 1);
    if (!lastClick.has(click.offerId) || click.createdAt > (lastClick.get(click.offerId) ?? "")) {
      lastClick.set(click.offerId, click.createdAt);
    }
  }
  const ranked = [...offers].sort(
    (a, b) => (clickCount.get(b.id) ?? 0) - (clickCount.get(a.id) ?? 0) || b.score - a.score,
  );

  const days: { label: string; total: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    days.push({
      label: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      total: clicks.filter((click) => click.createdAt.slice(0, 10) === key).length,
    });
  }
  const maxDay = Math.max(1, ...days.map((day) => day.total));

  return (
    <AdminShell title="Cliques por produto">
      <div className="stats">
        <div className="card stat"><strong>{clicks.length}</strong><span className="muted">cliques totais</span></div>
        <div className="card stat"><strong>{byChannel.loja ?? 0}</strong><span className="muted">vindos da loja</span></div>
        <div className="card stat"><strong>{byChannel.whatsapp ?? 0}</strong><span className="muted">do WhatsApp</span></div>
        <div className="card stat"><strong>{byChannel.telegram ?? 0}</strong><span className="muted">do Telegram</span></div>
        <div className="card stat"><strong>{entryClicks}</strong><span className="muted">entradas no grupo/canal</span></div>
        <div className="card stat"><strong>{publications.filter((p) => p.status === "sent").length}</strong><span className="muted">publicações enviadas</span></div>
      </div>

      <section className="card" style={{ marginBottom: 18 }}>
        <h2>Últimos 14 dias</h2>
        <div className="click-bars">
          {days.map((day) => (
            <div key={day.label} className="click-bar">
              <span className="click-bar-value">{day.total || ""}</span>
              <div className="click-bar-fill" style={{ height: `${Math.max(4, (day.total / maxDay) * 72)}px` }} />
              <span className="click-bar-label">{day.label}</span>
            </div>
          ))}
        </div>
        <p className="muted" style={{ fontSize: 13 }}>
          Todo clique num produto da loja ou numa oferta do grupo passa pelo link curto do CaBeni e fica registrado aqui, com o canal de origem.
        </p>
      </section>

      <section className="card">
        <h2>Ranking de cliques</h2>
        <table className="table">
          <thead>
            <tr><th>#</th><th>Produto</th><th>Preço</th><th>Nota</th><th>Status</th><th>Cliques</th><th>Último clique</th></tr>
          </thead>
          <tbody>
            {ranked.map((offer, index) => (
              <tr key={offer.id}>
                <td>{index + 1}</td>
                <td>{offer.title}</td>
                <td>{formatBRL(offer.priceCents)}</td>
                <td><span className="score">{offer.score}</span></td>
                <td>{offer.status}</td>
                <td><strong>{clickCount.get(offer.id) ?? 0}</strong></td>
                <td>
                  {lastClick.has(offer.id)
                    ? new Date(lastClick.get(offer.id)!).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">
          Canais: {Object.entries(byChannel).map(([channel, total]) => `${CHANNEL_LABEL[channel] ?? channel} ${total}`).join(" · ") || "nenhum clique ainda"}.
          Pedidos e comissão entram pelo relatório dos programas de afiliados.
        </p>
      </section>
    </AdminShell>
  );
}
