import { AdminShell } from "@/components/AdminShell";
import { MessageForm } from "@/components/ClientActions";
import { listScheduledMessages } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const messages = await listScheduledMessages();
  return (
    <AdminShell title="Mensagens no grupo">
      <p className="lead" style={{ marginBottom: 22 }}>
        Avisos programados para aquecer o grupo: bom dia, prévia do garimpo,
        lembrete de cupom vencendo. Saem pela mesma fila das ofertas.
      </p>
      <MessageForm />
      <section className="card" style={{ marginTop: 22 }}>
        <h2>Programadas</h2>
        <table className="table">
          <thead><tr><th>Quando</th><th>Canal</th><th>Texto</th><th>Status</th></tr></thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>{new Date(message.scheduledAt).toLocaleString("pt-BR")}</td>
                <td>{message.channel === "whatsapp" ? "WhatsApp" : "Telegram"}</td>
                <td>{message.text}</td>
                <td>{message.status}{message.error ? <div className="muted">{message.error}</div> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {messages.length === 0 ? <p className="muted">Nenhuma mensagem programada.</p> : null}
      </section>
    </AdminShell>
  );
}
