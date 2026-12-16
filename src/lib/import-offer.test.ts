import { describe, expect, it } from "vitest";
import { brlToCents, parseOfferHtml } from "./import-offer";

describe("importador de oferta por link", () => {
  it("lê página social do Mercado Livre (og:title com preço)", () => {
    const html = `
      <meta property="og:title" content="Escovas para cabelo escova redonda UMI 1.26&quot; x 3 u - marrom-claro - R$ 78">
      <meta property="og:description" content="Olha o que eu encontrei! Escovas - R$ 78 no Mercado Livre.">
      <meta property="og:image" content="https://http2.mlstatic.com/D_NQ_NP_123-P.webp">`;
    const offer = parseOfferHtml(html, "mercado-livre");
    expect(offer.title).toContain("Escovas para cabelo");
    expect(offer.title).not.toContain("R$");
    expect(offer.priceCents).toBe(7800);
    expect(offer.imageUrl).toContain("mlstatic.com");
    expect(offer.category).toBe("beleza");
  });

  it("lê de/por da descrição", () => {
    const html = `
      <meta property="og:title" content="Air Fryer 5L digital">
      <meta property="og:description" content="De R$ 599,90 por R$ 329,90 no Mercado Livre">`;
    const offer = parseOfferHtml(html, "mercado-livre");
    expect(offer.priceCents).toBe(32990);
    expect(offer.oldPriceCents).toBe(59990);
    expect(offer.category).toBe("cozinha");
  });

  it("converte valores em reais", () => {
    expect(brlToCents("1.234,56")).toBe(123456);
    expect(brlToCents("78")).toBe(7800);
    expect(brlToCents("")).toBeUndefined();
  });
});
