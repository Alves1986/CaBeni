import { AdminShell } from "@/components/AdminShell";
import { SettingsForm } from "@/components/ClientActions";
import { getSettings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AutomationPage() {
  const settings = await getSettings();
  return (
    <AdminShell title="Automação">
      <p className="lead" style={{ marginBottom: 22 }}>
        O motor do CaBeni: o radar garimpa com seus filtros, o cupom entra no preço,
        a mensagem sai no seu layout com a marca na foto e a fila respeita janela,
        intervalo e variação para proteger o número.
      </p>
      <SettingsForm initial={settings as unknown as Record<string, unknown>} />
    </AdminShell>
  );
}
