import Link from "next/link";
import { OfferCard } from "@/components/OfferCard";
import { env } from "@/lib/env";
import { discountPercent, formatBRL } from "@/lib/offer-utils";
import { countEntryClicks, listClicks, listOffers, listPublications } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allOffers, clicks, publications, entryClicks] = await Promise.all([
    listOffers(), listClicks(), listPublications(), countEntryClicks(),
  ]);
  const offers = allOffers.filter((offer) => ["approved", "scheduled", "published"].includes(offer.status));
  const featured = offers[0];
  const publishedCount = publications.filter((pub) => pub.status === "sent").length;
  const avgDiscount = offers.length
    ? Math.round(offers.reduce((sum, offer) => sum + discountPercent(offer), 0) / offers.length)
    : 0;
  const hasEntry = Boolean(env.whatsappGroupUrl || env.telegramChannelUrl);
  const totalClicks = clicks.length + entryClicks;
  // Sem operação ainda, número zerado na vitrine só enfraquece a página:
  // a faixa de números só aparece quando houver algo real para mostrar.
  const hasStats = offers.length > 0 || publishedCount > 0 || totalClicks > 0;

  return (
    <main>
      <section className="hero">
        <div>
          <p className="eyebrow">Garimpo diário · Shopee e Mercado Livre</p>
          <h1>Oferta boa, conferida, direto no seu WhatsApp.</h1>
          <p className="lead">
            O CaBeni garimpa o dia inteiro, confere desconto e cupom, e só manda
            para o grupo o que realmente vale a pena — com o preço final já calculado.
            Sem spam, sem link quebrado, sem você perder tempo procurando.
          </p>
          <div className="actions">
            {hasEntry ? (
              <a className="button" href="/entrar?origem=site">Entrar no grupo grátis</a>
            ) : (
              <a className="button" href="#ofertas">Ver ofertas de hoje</a>
            )}
            <a className="button ghost" href="#como-funciona">Como funciona</a>
          </div>
          <p className="muted" style={{ marginTop: 14 }}>
            Grátis para entrar · só administradores postam · saia quando quiser
          </p>
        </div>

        <div className="card" aria-label="Exemplo de oferta no grupo">
          <span className="badge teal">Grupo CaBeni Achadinhos</span>
          {featured ? (
            <div style={{ marginTop: 16 }}>
              <div className="offer-image" style={{ height: 190 }}>
                {featured.imageUrl ? <img src={featured.imageUrl} alt="" /> : <span>🛍️</span>}
              </div>
              <h3 style={{ marginTop: 14 }}>🔥 {featured.title}</h3>
              <p>
                {featured.oldPriceCents ? <span className="old-price">{formatBRL(featured.oldPriceCents)}</span> : null}
                <span className="price">{formatBRL(featured.priceCents)}</span>
                {discountPercent(featured) > 0 ? <strong style={{ color: "var(--brand-dark)" }}> {discountPercent(featured)}% OFF</strong> : null}
              </p>
              {featured.couponCode && featured.couponPriceCents ? (
                <p className="notice success">🎟️ Com o cupom <strong>{featured.couponCode}</strong>: {formatBRL(featured.couponPriceCents)}</p>
              ) : null}
              <a className="button" href={`/o/${featured.slug}?c=site`} target="_blank" rel="noreferrer">Pegar essa oferta</a>
            </div>
          ) : (
            <div style={{ marginTop: 16 }}>
              <h3>🔥 O garimpo de hoje já já aparece</h3>
              <p className="muted">
                Cada oferta chega assim: foto, preço antigo e novo, cupom aplicado
                quando tem, e o link direto. Nada de caçar desconto em grupo lotado de anúncio.
              </p>
            </div>
          )}
        </div>
      </section>

      {hasStats ? (
        <section className="stats">
          <div className="card stat"><strong>{offers.length}</strong><span className="muted">ofertas selecionadas agora</span></div>
          <div className="card stat"><strong>{avgDiscount}%</strong><span className="muted">desconto médio da seleção</span></div>
          <div className="card stat"><strong>{publishedCount}</strong><span className="muted">ofertas já enviadas aos canais</span></div>
          <div className="card stat"><strong>{totalClicks}</strong><span className="muted">cliques de quem já aproveita</span></div>
        </section>
      ) : null}

      <section className="section" id="como-funciona">
        <p className="eyebrow">Como funciona</p>
        <h2>Curadoria de verdade, em 4 passos</h2>
        <div className="grid" style={{ marginTop: 20 }}>
          <div className="card"><span className="badge">1 · Garimpa</span><h3 style={{ marginTop: 12 }}>Radar o dia inteiro</h3><p className="muted">Mais vendidos, ofertas relâmpago e maior desconto nas categorias que importam: casa, cozinha, beleza e tech.</p></div>
          <div className="card"><span className="badge">2 · Confere</span><h3 style={{ marginTop: 12 }}>Cupom e preço final</h3><p className="muted">Se tem cupom válido, o preço que você vê já é o preço com cupom, com o código do lado. Sem código inválido.</p></div>
          <div className="card"><span className="badge">3 · Seleciona</span><h3 style={{ marginTop: 12 }}>Só o que vale</h3><p className="muted">Desconto mínimo, nada repetido toda hora e ritmo espaçado. Grupo que você não precisa silenciar.</p></div>
          <div className="card"><span className="badge">4 · Entrega</span><h3 style={{ marginTop: 12 }}>WhatsApp e Telegram</h3><p className="muted">A mesma oferta, no canal que você preferir, com link direto para comprar antes que o preço volte.</p></div>
        </div>
      </section>

      <section className="section" id="ofertas">
        <p className="eyebrow">Selecionadas</p>
        <h2>Ofertas em destaque</h2>
        <div className="grid" style={{ marginTop: 20 }}>
          {offers.map((offer) => <OfferCard key={offer.id} offer={offer} />)}
        </div>
        {offers.length === 0 ? (
          <div className="notice">{hasEntry
            ? "A curadoria de hoje ainda não saiu. Entra no grupo que você recebe assim que publicar."
            : "A primeira curadoria está sendo preparada. O grupo abre em breve, com as primeiras ofertas conferidas."}</div>
        ) : null}
        {hasEntry ? (
          <div className="actions"><a className="button" href="/entrar?origem=site-ofertas">Quero receber no WhatsApp</a></div>
        ) : null}
      </section>

      <section className="section">
        <p className="eyebrow">Perguntas frequentes</p>
        <h2>Antes de entrar</h2>
        <div className="grid two" style={{ marginTop: 20 }}>
          <div className="card"><h3>É grátis mesmo?</h3><p className="muted">É. Você entra no grupo e recebe as ofertas. Quando compra pelo link, a loja paga uma comissão ao CaBeni — você não paga nada a mais por isso.</p></div>
          <div className="card"><h3>Vai lotar meu WhatsApp?</h3><p className="muted">Não. Só administradores postam, as ofertas são espaçadas ao longo do dia e nada se repete toda hora.</p></div>
          <div className="card"><h3>Os cupons funcionam?</h3><p className="muted">Só divulgamos cupom conferido, com preço final calculado e validade. Se o cupom não se aplica à oferta, ele nem aparece.</p></div>
          <div className="card"><h3>Posso sair quando quiser?</h3><p className="muted">Pode, sem falar com ninguém. E se preferir, acompanhe pelo Telegram em vez do WhatsApp.</p></div>
        </div>
        <p className="muted" style={{ marginTop: 22 }}>
          Feito pelo Anderson, em Telêmaco Borba. <Link href="/admin">Área do Anderson</Link>
        </p>
      </section>
    </main>
  );
}
