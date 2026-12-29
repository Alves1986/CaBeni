import Link from "next/link";
import { StoreBoard } from "@/components/StoreBoard";
import { getSettings, listOffers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function LojaPage({ searchParams }: { searchParams: Promise<{ categoria?: string; plataforma?: string; q?: string; ordenar?: string }> }) {
  const { hiddenPlatforms } = await getSettings();
  const offers = (await listOffers()).filter((offer) =>
    ["approved", "scheduled", "published"].includes(offer.status) &&
    !hiddenPlatforms.includes(offer.marketplace),
  );
  const { categoria, plataforma, q, ordenar } = await searchParams;
  const sortKeys = ["score", "sales", "discount", "priceAsc", "priceDesc", "rating"] as const;
  const initialSort = sortKeys.includes(ordenar as typeof sortKeys[number])
    ? (ordenar as typeof sortKeys[number])
    : "score";
  const initialCategory = categoria && offers.some((offer) => offer.category === categoria) ? categoria : "todas";
  const initialPlatform = plataforma && offers.some((offer) => offer.marketplace === plataforma) ? plataforma : "todas";
  return (
    <main className="shell" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <p className="eyebrow">loja CaBeni · achadinhos conferidos</p>
      <h1 style={{ marginBottom: 8 }}>{initialCategory !== "todas" ? `${initialCategory} · achados conferidos` : "Só entra o que vende bem."}</h1>
      <p className="lead" style={{ marginBottom: 22 }}>
        Cada produto aqui passou na curadoria: desconto real, avaliação alta de quem
        comprou e volume de vendas comprovado. Você clica, compra na loja oficial
        (Mercado Livre, Shopee, Amazon ou Magalu) e recebe em casa — sem pagar nada a mais por isso.
      </p>
      <StoreBoard offers={offers} initialCategory={initialCategory} initialPlatform={initialPlatform} initialQuery={q ?? ""} initialSort={initialSort} />
      <p className="muted" style={{ marginTop: 28, fontSize: 13 }}>
        Preços conferidos automaticamente e sujeitos a mudança no marketplace.
        Links de afiliado: a loja pode receber comissão sem custo extra para você.{" "}
        <Link href="/">Voltar para a página inicial</Link>
      </p>
    </main>
  );
}
