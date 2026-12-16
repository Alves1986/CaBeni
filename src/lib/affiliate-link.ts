/**
 * Garantia do link que paga comissão.
 *
 * No Mercado Livre, só o link de compartilhamento gerado na barra/central
 * de Afiliados (meli.la/...) registra clique e venda na conta do afiliado.
 * Link de anúncio/catálogo com parâmetros de etiqueta colados na mão NÃO é
 * esse link — pode cair em outro produto e não garante comissão.
 * Por isso oferta manual do ML só entra com meli.la.
 */
export function affiliateLinkError(
  marketplace: "shopee" | "mercado-livre",
  affiliateUrl: string,
): string | undefined {
  if (marketplace !== "mercado-livre") return undefined;
  let url: URL;
  try {
    url = new URL(affiliateUrl.trim());
  } catch {
    return "Link inválido. Cole o link de compartilhamento meli.la gerado nos Afiliados do Mercado Livre.";
  }
  const isShareLink =
    url.protocol === "https:" &&
    url.hostname === "meli.la" &&
    /^\/[A-Za-z0-9]+\/?$/.test(url.pathname);
  if (!isShareLink) {
    return "Esse não é o link de compartilhamento do Mercado Livre. Gere o link meli.la na barra de Afiliados do anúncio e cole ele aqui — é ele que garante sua comissão.";
  }
  return undefined;
}
