import { AdminShell } from "@/components/AdminShell";
import { OfferActions, PriceCheckButton, RadarButton } from "@/components/ClientActions";
import { OfferCard } from "@/components/OfferCard";
import { env } from "@/lib/env";
import { listOffers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function RadarPage() {
  const offers = (await listOffers()).filter((offer) => offer.status === "radar");
  return (
    <AdminShell title="Radar de ofertas">
      <div className="card" style={{ marginBottom: 22 }}>
        <h2>Shopee automática</h2>
        <p className="muted">
          Palavras-chave atuais: <strong>{env.shopeeKeywords.join(", ")}</strong>.
          Quando a Open API for liberada e as credenciais entrarem no ambiente,
          o radar busca, pontua e joga as melhores ofertas aqui para curadoria.
        </p>
        <RadarButton />
        <div style={{ marginTop: 14 }}><PriceCheckButton /></div>
      </div>
      <div className="grid">
        {offers.map((offer) => (
          <div key={offer.id}>
            <OfferCard offer={offer} admin />
            <OfferActions offerId={offer.id} />
          </div>
        ))}
      </div>
      {offers.length === 0 ? <div className="notice">Nenhuma oferta no radar agora.</div> : null}
    </AdminShell>
  );
}
