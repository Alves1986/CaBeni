/**
 * Garantia do link que paga comissão.
 *
 * No Mercado Livre, só o link de compartilhamento gerado na barra/central
 * de Afiliados (meli.la/...) registra clique e venda na conta do afiliado.
 * Link de anúncio/catálogo com parâmetros de etiqueta colados na mão NÃO é
 * esse link — pode cair em outro produto e não garante comissão.
 * Por isso oferta manual do ML só entra com meli.la.
 */
import type { Marketplace } from "./types";

export function affiliateLinkError(
  marketplace: Marketplace,
  affiliateUrl: string,
): string | undefined {
  if (marketplace === "shopee") return undefined;
  let url: URL;
  try {
    url = new URL(affiliateUrl.trim());
  } catch {
    return marketplace === "mercado-livre"
      ? "Link inválido. Cole o link de compartilhamento meli.la gerado nos Afiliados do Mercado Livre."
      : "Link inválido. Cole o link oficial gerado na sua conta de afiliado.";
  }
  if (marketplace === "amazon") {
    const host = url.hostname.replace(/^www\./, "");
    const shortLink = (host === "amzn.to" || host === "a.co") && url.pathname.length > 1;
    const taggedLink =
      (host === "amazon.com.br" || host.endsWith(".amazon.com.br")) &&
      Boolean(url.searchParams.get("tag"));
    if (!shortLink && !taggedLink) {
      return "Esse link da Amazon não carrega sua etiqueta de associado. Gere o link na barra SiteStripe da página do produto (ele sai como amzn.to ou com tag=) e cole ele aqui — é ele que garante sua comissão.";
    }
    return undefined;
  }
  if (marketplace === "magalu") {
    const host = url.hostname.replace(/^www\./, "");
    const storeLink = host === "magazinevoce.com.br" && url.pathname.split("/").filter(Boolean).length >= 1;
    if (!storeLink) {
      return "Esse não é o link da sua loja de divulgador Magalu. Abra o produto dentro da sua loja (magazinevoce.com.br/sua-loja), gere/copie o link de lá e cole aqui — link comum do site da Magalu não registra a venda pra você.";
    }
    return undefined;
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
