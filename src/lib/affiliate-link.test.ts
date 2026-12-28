import { describe, expect, it } from "vitest";
import { affiliateLinkError } from "./affiliate-link";

describe("garantia do link de compartilhamento", () => {
  it("aceita meli.la no Mercado Livre", () => {
    expect(affiliateLinkError("mercado-livre", "https://meli.la/2a3jjUN")).toBeUndefined();
  });

  it("recusa link de catálogo com etiqueta colada na mão", () => {
    const error = affiliateLinkError(
      "mercado-livre",
      "https://www.mercadolivre.com.br/relogio-casio/p/MLB20805815?matt_word=anderfreeshop&matt_tool=28273076",
    );
    expect(error).toContain("meli.la");
  });

  it("recusa anúncio direto e link inválido no Mercado Livre", () => {
    expect(
      affiliateLinkError("mercado-livre", "https://produto.mercadolivre.com.br/MLB-3744390439-_JM"),
    ).toContain("meli.la");
    expect(affiliateLinkError("mercado-livre", "não é link")).toContain("meli.la");
  });

  it("não bloqueia Shopee (link vem da API ou do compartilhamento dela)", () => {
    expect(affiliateLinkError("shopee", "https://s.shopee.com.br/abc123")).toBeUndefined();
    expect(affiliateLinkError("shopee", "https://shopee.com.br/produto-i.1.2")).toBeUndefined();
  });
});

describe("affiliateLinkError Amazon e Magalu", () => {
  it("aceita amzn.to e link com tag= na Amazon", () => {
    expect(affiliateLinkError("amazon", "https://amzn.to/3abcXYZ")).toBeUndefined();
    expect(
      affiliateLinkError("amazon", "https://www.amazon.com.br/dp/B012345678?tag=cabeni-20"),
    ).toBeUndefined();
  });

  it("recusa link da Amazon sem etiqueta de associado", () => {
    expect(affiliateLinkError("amazon", "https://www.amazon.com.br/dp/B012345678")).toContain("SiteStripe");
  });

  it("aceita link da loja de divulgador Magalu", () => {
    expect(
      affiliateLinkError("magalu", "https://www.magazinevoce.com.br/cabeni/produto/123/"),
    ).toBeUndefined();
  });

  it("recusa link comum do site da Magalu", () => {
    expect(
      affiliateLinkError("magalu", "https://www.magazineluiza.com.br/produto/p/123/"),
    ).toContain("magazinevoce.com.br");
  });
});
