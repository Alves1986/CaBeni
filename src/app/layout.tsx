import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CaBeni — achadinhos garimpados para você",
  description: "Ofertas selecionadas da Shopee e do Mercado Livre, com curadoria do Anderson.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="shell">
          <header className="topbar">
            <Link className="logo" href="/">
              <img className="logo-mark" src="/icon.svg" alt="CaBeni" />
              <span>CaBeni<small>achadinhos do Anderson</small></span>
            </Link>
            <nav className="nav">
              <Link href="/">Ofertas</Link>
              <Link href="/admin">Painel</Link>
              <Link href="/admin/radar">Radar</Link>
              <Link href="/admin/nova-oferta">Nova oferta</Link>
              <Link href="/admin/fila">Fila</Link>
            </nav>
          </header>
          {children}
          <footer className="footer">
            CaBeni — nomeado em homenagem ao Caio e ao Benicio. Links de afiliado:
            você não paga nada a mais e ajuda o canal a continuar garimpando.
          </footer>
        </div>
      </body>
    </html>
  );
}
