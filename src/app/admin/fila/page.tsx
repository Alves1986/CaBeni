import { AdminShell } from "@/components/AdminShell";
import { QueueButton } from "@/components/ClientActions";
import { listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  const [publications, offers] = await Promise.all([listPublications(), listOffers()]);
  return (
    <AdminShell title="Fila de publicação">
      <div className="card" style={{ marginBottom: 22 }}>
        <h2>Publicações agendadas</h2>
        <p className="muted">A fila respeita o horário de cada canal. Em produção, um cron chama esta rotina de tempos em tempos.</p>
        <QueueButton />
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Oferta</th><th>Canal</th><th>Horário</th><th>Status</th></tr></thead>
          <tbody>
            {publications.map((pub) => (
              <tr key={pub.id}>
                <td>{offers.find((offer) => offer.id === pub.offerId)?.title ?? pub.offerId}</td>
                <td>{pub.channel === "whatsapp" ? "WhatsApp" : "Telegram"}</td>
                <td>{new Date(pub.scheduledAt).toLocaleString("pt-BR")}</td>
                <td>{pub.status}{pub.error ? <div className="muted">{pub.error}</div> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {publications.length === 0 ? <p className="muted">Fila vazia.</p> : null}
      </div>
    </AdminShell>
  );
}
