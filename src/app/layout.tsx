import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { env } from "@/lib/env";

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
