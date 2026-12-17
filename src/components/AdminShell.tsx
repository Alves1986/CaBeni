import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin, isDemoAdminAllowed } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <main className="section">
      <p className="eyebrow">Gestão da loja CaBeni</p>
      <h1 style={{ fontSize: "clamp(26px, 4vw, 36px)", margin: "4px 0 14px" }}>{title}</h1>
      <nav className="nav admin-nav" style={{ marginBottom: 24 }}>
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/produtos">Produtos</Link>
        <Link href="/admin/radar">Curadoria</Link>
        <Link href="/admin/resultados">Cliques</Link>
        <Link href="/admin/fila">Fila</Link>
        <Link href="/admin/canais">Canais</Link>
        <Link href="/admin/cupons">Cupons</Link>
        <Link href="/admin/mensagens">Mensagens</Link>
        <Link href="/admin/automacao">Automação</Link>
        <Link href="/admin/nova-oferta">+ Novo produto</Link>
        <Link href="/loja">Ver loja ↗</Link>
        <LogoutButton />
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
