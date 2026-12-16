import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin, isDemoAdminAllowed } from "@/lib/auth";

export async function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <main className="section">
      <p className="eyebrow">Painel do Anderson</p>
      <h1 style={{ fontSize: "clamp(38px, 6vw, 62px)" }}>{title}</h1>
      <nav className="nav" style={{ marginBottom: 24 }}>
        <Link href="/admin">Hoje</Link>
        <Link href="/admin/radar">Radar</Link>
        <Link href="/admin/nova-oferta">Nova oferta</Link>
        <Link href="/admin/fila">Fila</Link>
        <Link href="/admin/canais">Canais</Link>
        <Link href="/admin/automacao">Automação</Link>
        <Link href="/admin/cupons">Cupons</Link>
        <Link href="/admin/mensagens">Mensagens</Link>
        <Link href="/admin/resultados">Resultados</Link>
      </nav>
      {isDemoAdminAllowed() ? (
        <div className="notice" style={{ marginBottom: 20 }}>
          Modo demonstração: defina <strong>ADMIN_PASSWORD</strong> e <strong>AUTH_SECRET</strong> para proteger o painel.
        </div>
      ) : null}
      {children}
    </main>
  );
}
