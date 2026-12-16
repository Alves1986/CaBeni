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
          <p className="eyebrow">automação de ofertas · WhatsApp e Telegram</p>
          <h1>
            Ofertas boas chegando no seu grupo <span className="accent">o dia inteiro.</span>
            <br />Sem você procurar nada.
          </h1>
          <p className="lead">
            O CaBeni garimpa a Shopee e o Mercado Livre, confere o cupom e calcula
            o preço final, monta a mensagem com a marca do canal e entrega no grupo
            no ritmo certo — espaçado, sem repetir e sem spam.
          </p>
          <div className="actions">
            {hasEntry ? (
              <a className="button" href="/entrar?origem=site">Entrar no grupo grátis</a>
            ) : (
              <a className="button" href="#ofertas">Ver ofertas de hoje</a>
            )}
            <a className="button ghost" href="#como-funciona">Ver como funciona</a>
          </div>
          <div className="guarantees">
            <span>Grátis para entrar</span>
            <span>Só admins postam</span>
            <span>Cupom conferido</span>
            <span>Saia quando quiser</span>
          </div>
        </div>

        <div className="phone" aria-label="Como a oferta chega no grupo">
          <div className="phone-screen">
            <div className="phone-head">
              <img className="phone-avatar" src="/icon.png" alt="" />
              <span>CaBeni Achadinhos<small>grupo de ofertas · só admins postam</small></span>
            </div>
            <div className="phone-body">
              <div className="bubble">
                <div className="offer-image">
                  {featured?.imageUrl ? <img src={featured.imageUrl} alt="" /> : <span>🛍️</span>}
                  <span className="brand-tag">@cabeniachadinhos</span>
                </div>
                <p style={{ margin: "10px 2px 0" }}>
                  🔥 <strong>{featured ? featured.title : "Air Fryer 5L digital com painel touch"}</strong>
                </p>
                <p style={{ margin: "6px 2px 0" }}>
                  {featured?.oldPriceCents || !featured ? (
                    <span className="old-price">{formatBRL(featured?.oldPriceCents ?? 59990)}</span>
                  ) : null}
                  <strong style={{ fontSize: 20 }}>{formatBRL(featured?.priceCents ?? 32990)}</strong>
                  {!featured || discountPercent(featured) > 0 ? (
                    <>{" "}<strong style={{ color: "var(--brand-dark)" }}>
                      {featured ? `${discountPercent(featured)}% OFF` : "45% OFF"}
                    </strong></>
                  ) : null}
                </p>
                {!featured || (featured.couponCode && featured.couponPriceCents && featured.couponPriceCents < featured.priceCents) ? (
                  <div className="coupon-box">
                    🎟️ Com o cupom <strong>{featured?.couponCode ?? "CABENI10"}</strong>:{" "}
                    <strong>{formatBRL(featured?.couponPriceCents ?? 29691)}</strong>
                  </div>
                ) : null}
                <p style={{ margin: "10px 2px 0" }}>
                  👉 {featured ? `cabeni.vercel.app/o/${featured.slug}` : "cabeni.vercel.app/o/air-fryer-5l"}
                </p>
                {!featured ? <p className="muted" style={{ fontSize: 12 }}>Exemplo ilustrativo de como a oferta chega.</p> : null}
                <div className="time">09:41 ✓✓</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {hasStats ? (
        <section className="stats">
          {offers.length > 0 ? <div className="card stat"><strong>{offers.length}</strong><span className="muted">ofertas selecionadas agora</span></div> : null}
          {avgDiscount > 0 ? <div className="card stat"><strong>{avgDiscount}%</strong><span className="muted">desconto médio da seleção</span></div> : null}
          {publishedCount > 0 ? <div className="card stat"><strong>{publishedCount}</strong><span className="muted">ofertas já enviadas aos canais</span></div> : null}
          {totalClicks > 0 ? <div className="card stat"><strong>{totalClicks}</strong><span className="muted">cliques de quem já aproveita</span></div> : null}
        </section>
      ) : null}

      <section className="section">
        <p className="eyebrow">o problema</p>
        <h2>Grupo de ofertas morre quando a oferta para.</h2>
        <div className="vs" style={{ marginTop: 22 }}>
          <div className="card bad">
            <h3>❌ Procurando na mão</h3>
            <ul>
              <li>Você abre 5 apps e não acha nada que preste</li>
              <li>Cupom vencido ou que não se aplica ao produto</li>
              <li>Preço "promocional" que é o preço de sempre</li>
              <li>Quando acha, a oferta relâmpago já acabou</li>
            </ul>
          </div>
          <div className="card good">
            <h3>✅ Com o CaBeni</h3>
            <ul>
              <li>Radar garimpando Shopee e Mercado Livre o dia todo</li>
              <li>Cupom conferido, com preço final já calculado</li>
              <li>Desconto mínimo e nada repetido toda hora</li>
              <li>Oferta pronta no WhatsApp e no Telegram</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="dark-section" id="como-funciona">
        <p className="eyebrow">motor de ofertas 24h</p>
        <h2>Como funciona, em 4 etapas</h2>
        <div className="steps" style={{ marginTop: 24 }}>
          <div className="card"><span className="step-num">01</span><h3 style={{ marginTop: 10 }}>Garimpa</h3><p className="muted">Mais vendidos, maior desconto e ofertas relâmpago nas categorias escolhidas.</p></div>
          <div className="card"><span className="step-num">02</span><h3 style={{ marginTop: 10 }}>Aplica o cupom</h3><p className="muted">Confere mínimo, teto, categoria e validade. O preço que você vê já é o final.</p></div>
          <div className="card"><span className="step-num">03</span><h3 style={{ marginTop: 10 }}>Monta a mensagem</h3><p className="muted">Foto com a marca do canal, preço antigo e novo, código do cupom e link direto.</p></div>
          <div className="card"><span className="step-num">04</span><h3 style={{ marginTop: 10 }}>Entrega no ritmo</h3><p className="muted">Fila espaçada com janela de horário e variação, para o grupo não virar spam.</p></div>
        </div>
      </section>

      <section className="section" id="ofertas">
        <p className="eyebrow">selecionadas</p>
        <h2>Ofertas em destaque</h2>
        <div className="grid" style={{ marginTop: 20 }}>
          {offers.map((offer) => <OfferCard key={offer.id} offer={offer} />)}
        </div>
        {offers.length === 0 ? (
          <div className="notice">A curadoria de hoje ainda não saiu. Assim que publicar, aparece aqui e nos canais.</div>
        ) : null}
      </section>

      <section className="section">
        <p className="eyebrow">o que o CaBeni faz por você</p>
        <h2>Tudo pensado para você só clicar e economizar</h2>
        <div className="feature-grid" style={{ marginTop: 22 }}>
          <div className="card"><h3>🎟️ Cupom aplicado no preço</h3><p className="muted">Nada de código inválido: regra conferida produto a produto e preço final na mensagem.</p></div>
          <div className="card"><h3>🛡️ Ritmo anti-spam</h3><p className="muted">Intervalo entre ofertas, janela de horário e deduplicação. Grupo que você não silencia.</p></div>
          <div className="card"><h3>🏷️ Marca na foto</h3><p className="muted">Toda oferta sai com a identidade do CaBeni, mesmo quando alguém encaminha.</p></div>
          <div className="card"><h3>🔗 Um link só para entrar</h3><p className="muted">Bio, story ou QR: o link de entrada leva direto ao grupo, sem trocar endereço.</p></div>
          <div className="card"><h3>📲 WhatsApp e Telegram</h3><p className="muted">A mesma oferta nos dois canais. Você acompanha onde preferir.</p></div>
          <div className="card"><h3>🎯 Curadoria com critério</h3><p className="muted">Desconto mínimo, categorias certas e palavras proibidas fora. Só entra o que vale.</p></div>
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">perguntas frequentes</p>
        <h2>Antes de entrar</h2>
        <div className="grid two" style={{ marginTop: 20 }}>
          <div className="card"><h3>É grátis mesmo?</h3><p className="muted">É. Você entra no grupo e recebe as ofertas. Quando compra pelo link, a loja paga uma comissão ao CaBeni — você não paga nada a mais por isso.</p></div>
          <div className="card"><h3>Vai lotar meu WhatsApp?</h3><p className="muted">Não. Só administradores postam, as ofertas são espaçadas ao longo do dia e nada se repete toda hora.</p></div>
          <div className="card"><h3>Os cupons funcionam?</h3><p className="muted">Só divulgamos cupom conferido, com preço final calculado e validade. Se o cupom não se aplica à oferta, ele nem aparece.</p></div>
          <div className="card"><h3>Posso sair quando quiser?</h3><p className="muted">Pode, sem falar com ninguém. E se preferir, acompanhe pelo Telegram em vez do WhatsApp.</p></div>
        </div>
      </section>

      <section className="cta-final">
        <h2>As próximas ofertas já estão sendo garimpadas.</h2>
        <p style={{ opacity: .92, fontSize: 18 }}>
          Entra no grupo grátis e recebe a próxima seleção direto no WhatsApp.
        </p>
        <div className="actions" style={{ justifyContent: "center" }}>
          {hasEntry ? (
            <a className="button" href="/entrar?origem=site-final">Entrar no grupo grátis</a>
          ) : (
            <a className="button" href="#ofertas">Ver ofertas de hoje</a>
          )}
        </div>
        <p className="muted" style={{ marginTop: 22, color: "#ffedd5" }}>
          Feito pelo Anderson, em Telêmaco Borba. <Link href="/admin">Área do Anderson</Link>
        </p>
      </section>
    </main>
  );
}
