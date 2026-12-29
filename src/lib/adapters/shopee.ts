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
  const payload = JSON.stringify(
    Object.keys(variables).length ? { query, variables } : { query },
  );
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
  sales?: string | number;
  ratingStar?: string | number;
  offerLink?: string;
  productLink?: string;
}

// A Shopee manda a taxa como fração (0.13 = 13%); o CaBeni guarda em %.
function normalizeCommissionRate(value: string | number | undefined): number | undefined {
  const rate = Number(value ?? 0);
  if (!rate) return undefined;
  return rate <= 1 ? rate * 100 : rate;
}

function toCents(value: string | number | undefined): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
}

export async function searchShopeeOffers(keyword: string, limit = 20): Promise<NewOfferInput[]> {
  // A Open API da Shopee não aceita variables do GraphQL: argumentos vão
  // inline na query (com variables ela responde erro 10000 System Error).
  const fields = "nodes { itemId shopId productName imageUrl priceMin priceMax priceDiscountRate commissionRate sales ratingStar offerLink productLink } pageInfo { page limit hasNextPage }";
  const variants = [
    `keyword: ${JSON.stringify(keyword)}, sortType: 2, page: 1, limit: ${Math.min(limit, 10)}`,
    `listType: 0, sortType: 2, page: 1, limit: ${Math.min(limit, 10)}`,
    `keyword: ${JSON.stringify(keyword)}, page: 1, limit: ${Math.min(limit, 10)}`,
  ];
  let data: { productOfferV2: { nodes: ProductOfferNode[] } } | undefined;
  const errors: string[] = [];
  for (const args of variants) {
    try {
      data = await graphql(`{ productOfferV2(${args}) { ${fields} } }`, {});
      break;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (!data) throw new Error(`Shopee recusou as 3 formas da consulta: ${errors.join(" | ")}`);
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
        commissionRate: normalizeCommissionRate(node.commissionRate),
        rating: Number(node.ratingStar ?? 0) || undefined,
        salesCount: Number(node.sales ?? 0) || undefined,
        category: keyword,
        affiliateUrl: node.offerLink ?? node.productLink!,
        source: "radar" as const,
      };
    });
}

export async function generateShopeeShortLink(originUrl: string, subIds: string[]): Promise<string> {
  const cleanSubIds = subIds.map((id) => id.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean).slice(0, 5);
  const query = `mutation { generateShortLink(input: { originUrl: ${JSON.stringify(originUrl)}, subIds: ${JSON.stringify(cleanSubIds)} }) { shortLink } }`;
  const data = await graphql<{ generateShortLink: { shortLink: string } }>(query, {});
  return data.generateShortLink.shortLink;
}
