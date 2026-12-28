import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "CaBeni — achadinhos garimpados para você",
  description: "Ofertas selecionadas do Mercado Livre, Shopee, Amazon e Magalu, com curadoria do Anderson.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="announcement">
          ✓ Preços conferidos hoje · ✓ Só produto bem avaliado · ✓ Você compra na loja oficial, sem custo extra
        </div>
        <div className="shell">
          <header className="topbar">
            <Link className="logo" href="/">
              <img className="logo-mark" src="/icon.svg" alt="CaBeni" />
              <span>CaBeni<small>achadinhos do Anderson</small></span>
            </Link>
            <form className="header-search" action="/loja" method="get">
              <input name="q" placeholder="Buscar achado..." aria-label="Buscar achado" />
              <button type="submit" aria-label="Buscar">🔍</button>
            </form>
            <nav className="nav">
              <Link href="/loja">Loja</Link>
              {env.whatsappGroupUrl || env.telegramChannelUrl ? (
                <Link href="/entrar?origem=site">WhatsApp</Link>
              ) : null}
              <Link href="/admin">Gestão</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
