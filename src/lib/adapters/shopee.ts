import { createHash } from "crypto";
import { env } from "../env";
import type { NewOfferInput } from "../repository";

const ENDPOINT = "https://open-api.affiliate.shopee.com.br/graphql";

export function shopeeSignature(appId: string, timestamp: number, payload: string, secret: string): string {
  return createHash("sha256").update(`${appId}${timestamp}${payload}${secret}`).digest("hex");
}

async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  if (!env.shopeeAppId || !env.shopeeAppSecret) {
    throw new Error("Shopee Open API ainda não configurada: aguardando liberação e credenciais no ambiente.");
  }
  const payload = JSON.stringify({ query, variables });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = shopeeSignature(env.shopeeAppId, timestamp, payload, env.shopeeAppSecret);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `SHA256 Credential=${env.shopeeAppId}, Timestamp=${timestamp}, Signature=${signature}`,
    },
    body: payload,
  });
  if (!response.ok) throw new Error(`Shopee Open API respondeu ${response.status}`);
  const json = (await response.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new Error("Shopee Open API retornou resposta vazia");
  return json.data;
}

interface ProductOfferNode {
  itemId?: number | string;
  shopId?: number | string;
  productName?: string;
  imageUrl?: string;
  priceMin?: string | number;
  priceMax?: string | number;
  priceDiscountRate?: string | number;
  commissionRate?: string | number;
  offerLink?: string;
  productLink?: string;
}

function toCents(value: string | number | undefined): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
}

export async function searchShopeeOffers(keyword: string, limit = 20): Promise<NewOfferInput[]> {
  const query = `
    query ProductOffers($keyword: String, $page: Int, $limit: Int) {
      productOfferV2(keyword: $keyword, page: $page, limit: $limit) {
        nodes {
          itemId shopId productName imageUrl priceMin priceMax
          priceDiscountRate commissionRate offerLink productLink
        }
        pageInfo { page limit hasNextPage }
      }
    }`;
  const data = await graphql<{ productOfferV2: { nodes: ProductOfferNode[] } }>(query, {
    keyword, page: 1, limit,
  });
  return (data.productOfferV2.nodes ?? [])
    .filter((node) => node.productName && (node.offerLink || node.productLink))
    .map((node) => {
      const priceCents = toCents(node.priceMin);
      const discount = Number(node.priceDiscountRate ?? 0);
      const oldPriceCents = discount > 0 && discount < 100
        ? Math.round(priceCents / (1 - discount / 100))
        : undefined;
      return {
        marketplace: "shopee" as const,
        externalId: node.shopId && node.itemId ? `${node.shopId}:${node.itemId}` : undefined,
        title: node.productName!,
        imageUrl: node.imageUrl,
        priceCents,
        oldPriceCents,
        commissionRate: Number(node.commissionRate ?? 0) || undefined,
        category: keyword,
        affiliateUrl: node.offerLink ?? node.productLink!,
        source: "radar" as const,
      };
    });
}

export async function generateShopeeShortLink(originUrl: string, subIds: string[]): Promise<string> {
  const cleanSubIds = subIds.map((id) => id.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean).slice(0, 5);
  const query = `
    mutation GenerateShortLink($originUrl: String!, $subIds: [String]) {
      generateShortLink(input: { originUrl: $originUrl, subIds: $subIds }) { shortLink }
    }`;
  const data = await graphql<{ generateShortLink: { shortLink: string } }>(query, {
    originUrl, subIds: cleanSubIds,
  });
  return data.generateShortLink.shortLink;
}
