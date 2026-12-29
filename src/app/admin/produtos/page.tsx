import Link from "next/link";
import { MARKETPLACE_LABELS } from "@/lib/types";
import { AdminShell } from "@/components/AdminShell";
import { OfferActions } from "@/components/ClientActions";
import { whatsappShareUrl } from "@/components/OfferCard";
import { formatBRL } from "@/lib/offer-utils";
import { getSettings, listClicks, listOffers } from "@/lib/repository";
import { PlatformToggles } from "@/components/PlatformToggles";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  approved: "Na loja",
  scheduled: "Agendado",
  published: "Publicado",
  radar: "Curadoria",
  rejected: "Descartado",
  expired: "Expirado",
};

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const [offers, clicks, settings] = await Promise.all([listOffers(), listClicks(), getSettings()]);
  const clickCount = new Map<string, number>();
  for (const click of clicks) clickCount.set(click.offerId, (clickCount.get(click.offerId) ?? 0) + 1);
  const visible = status ? offers.filter((offer) => offer.status === status) : offers;
  const counts = offers.reduce<Record<string, number>>((acc, offer) => {
    acc[offer.status] = (acc[offer.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <AdminShell title="Produtos da loja">
      <PlatformToggles hiddenPlatforms={settings.hiddenPlatforms} />
      <div className="radar-tabs">
        <Link className={`radar-tab${!status ? " active" : ""}`} href="/admin/produtos">
          Todos ({offers.length})
        </Link>
        {Object.entries(STATUS_LABEL).map(([value, label]) =>
          counts[value] ? (
            <Link
              key={value}
              className={`radar-tab${status === value ? " active" : ""}`}
              href={`/admin/produtos?status=${value}`}
            >
              {label} ({counts[value]})
            </Link>
          ) : null,
        )}
      </div>
      <section className="card">
        <table className="table">
          <thead>
            <tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>Nota</th><th>Status</th><th>Cliques</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {visible.map((offer) => (
              <tr key={offer.id}>
                <td>
                  <a href={offer.affiliateUrl} target="_blank" rel="noreferrer">{offer.title}</a>
                  <br />
                  <span className="muted" style={{ fontSize: 12 }}>
                    {MARKETPLACE_LABELS[offer.marketplace]}
                    {offer.rating ? ` · ⭐ ${offer.rating.toLocaleString("pt-BR")}` : ""}
                  </span>
                </td>
                <td>{offer.category}</td>
                <td>{formatBRL(offer.priceCents)}</td>
                <td><span className="score">{offer.score}</span></td>
                <td>{STATUS_LABEL[offer.status] ?? offer.status}</td>
                <td><strong>{clickCount.get(offer.id) ?? 0}</strong></td>
                <td>
                  <a
                    className="button small whatsapp-share"
                    href={whatsappShareUrl(offer)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ marginBottom: 8 }}
                  >
                    💬 Compartilhar no WhatsApp
                  </a>
                  <OfferActions offerId={offer.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AdminShell>
  );
}
