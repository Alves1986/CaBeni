import { describe, expect, it } from "vitest";
import { applyBestCoupon, buildCopy, discountPercent, renderTemplate, scoreOffer, slugify } from "./offer-utils";
import type { Coupon } from "./types";
import { shopeeSignature } from "./adapters/shopee";
import type { Offer } from "./types";

describe("offer-utils", () => {
  it("gera slug sem acento", () => {
    expect(slugify("Air Fryer Elétrica 5L!")).toBe("air-fryer-eletrica-5l");
  });

  it("calcula desconto e nota", () => {
    expect(discountPercent({ priceCents: 5000, oldPriceCents: 10000 })).toBe(50);
    expect(scoreOffer({ priceCents: 5000, oldPriceCents: 10000, rating: 4.9, salesCount: 100000 })).toBeGreaterThan(75);
    expect(scoreOffer({ priceCents: 9000, oldPriceCents: 10000, rating: 4.1, salesCount: 10 })).toBeLessThan(30);
  });

  it("monta copy com aviso de afiliado", () => {
    const offer = {
      title: "Produto teste", priceCents: 4990, oldPriceCents: 9990,
    } as Offer;
    const copy = buildCopy(offer, "https://cabeni.example/o/teste");
    expect(copy).toContain("50% OFF");
    expect(copy).toContain("Link de afiliado");
  });
});

describe("shopeeSignature", () => {
  it("assina AppId + Timestamp + Payload + Secret em SHA-256", () => {
    expect(shopeeSignature("123", 1700000000, "{}", "segredo")).toHaveLength(64);
  });
});

describe("cupons e layout", () => {
  const coupon = {
    id: "1", ownerId: "anderson", marketplace: "shopee", code: "CABENI10",
    description: "", discountPercent: 10, minPriceCents: 5000, maxDiscountCents: 2000,
    active: true, createdAt: new Date().toISOString(),
  } as Coupon;

  it("aplica cupom respeitando mínimo e teto", () => {
    expect(applyBestCoupon({ marketplace: "shopee", category: "casa", priceCents: 10000 }, [coupon]))
      .toEqual({ code: "CABENI10", priceCents: 9000 });
    expect(applyBestCoupon({ marketplace: "shopee", category: "casa", priceCents: 4000 }, [coupon])).toBeNull();
    expect(applyBestCoupon({ marketplace: "mercado-livre", category: "casa", priceCents: 10000 }, [coupon])).toBeNull();
  });

  it("renderiza variáveis do layout", () => {
    const offer = { title: "Teste", priceCents: 4990, oldPriceCents: 9990, category: "casa", couponCode: "CABENI10", couponPriceCents: 4491 } as Offer;
    const text = renderTemplate("{titulo} {preco} {desconto} {bloco_cupom} {link}", offer, "https://cabeni.vercel.app/o/teste");
    expect(text).toContain("50% OFF");
    expect(text).toContain("CABENI10");
  });
});
