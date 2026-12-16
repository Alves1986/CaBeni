import { describe, expect, it } from "vitest";
import { buildCopy, discountPercent, scoreOffer, slugify } from "./offer-utils";
import { shopeeSignature } from "./adapters/shopee";
import type { Offer } from "./types";

describe("offer-utils", () => {
  it("gera slug sem acento", () => {
    expect(slugify("Air Fryer Elétrica 5L!")).toBe("air-fryer-eletrica-5l");
  });

  it("calcula desconto e nota", () => {
    expect(discountPercent({ priceCents: 5000, oldPriceCents: 10000 })).toBe(50);
    expect(scoreOffer({ priceCents: 5000, oldPriceCents: 10000, commissionRate: 10 })).toBeGreaterThan(80);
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
