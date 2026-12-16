import { AdminShell } from "@/components/AdminShell";
import { integrationStatus } from "@/lib/env";

export default function ChannelsPage() {
  return (
    <AdminShell title="Canais e integrações">
      <div className="grid two">
        {integrationStatus().map((item) => (
          <section className="card" key={item.name}>
            <span className={item.ready ? "badge teal" : "badge"}>{item.ready ? "Pronto" : "Pendente"}</span>
            <h2 style={{ marginTop: 14 }}>{item.name}</h2>
            <p className="muted">{item.hint}</p>
          </section>
        ))}
      </div>
      <div className="notice" style={{ marginTop: 22 }}>
        Segredos ficam só em variável de ambiente: chave da Shopee, token do Telegram,
        chave do WA-AKG e senha do painel nunca entram no chat, no repositório ou no frontend.
      </div>
    </AdminShell>
  );
}
