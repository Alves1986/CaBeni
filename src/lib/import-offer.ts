export type ImportedOffer = {
  marketplace: "mercado-livre" | "shopee" | "amazon" | "magalu";
  title: string;
  priceCents?: number;
  oldPriceCents?: number;
  imageUrl?: string;
  category: string;
};

const ALLOWED_HOSTS = [
  "meli.la",
  "mercadolivre.com.br",
  "produto.mercadolivre.com.br",
  "www.mercadolivre.com.br",
  "shopee.com.br",
  "www.shopee.com.br",
  "s.shopee.com.br",
  "shope.ee",
  "amazon.com.br",
  "www.amazon.com.br",
  "amzn.to",
  "a.co",
  "magazinevoce.com.br",
  "www.magazinevoce.com.br",
  "magazineluiza.com.br",
  "www.magazineluiza.com.br",
];

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function metaContent(html: string, property: string): string | undefined {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${property}["']`, "i"),
    new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']*)["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeEntities(match[1]).trim();
  }
  return undefined;
}

/** "1.234,56" | "78" | "78,90" -> centavos */
export function brlToCents(value: string): number | undefined {
  const cleaned = value.replace(/[^\d.,]/g, "");
  if (!cleaned) return undefined;
  const normalized = cleaned.includes(",")
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned;
  const number = Number(normalized);
  if (!Number.isFinite(number) || number <= 0) return undefined;
  return Math.round(number * 100);
}

function guessCategory(title: string): string {
  const t = title.toLowerCase();
  if (/(air fryer|panela|cozinha|cafeteira|liquidificador|fogão|forno|faca|pote|garrafa|assadeira)/.test(t)) return "cozinha";
  if (/(escova|cabelo|beleza|maquiagem|perfume|skincare|hidratante|shampoo|secador|chapinha|unha)/.test(t)) return "beleza";
  if (/(fone|celular|smart|bluetooth|carregador|cabo|teclado|mouse|monitor|notebook|caixa de som|relógio|relogio)/.test(t)) return "tech";
  if (/(sofá|sofa|cama|lençol|lencol|toalha|organiza|armário|armario|mesa|cadeira|luminária|luminaria|aspirador|ventilador)/.test(t)) return "casa";
  return "geral";
}

export function parseOfferHtml(html: string, marketplace: ImportedOffer["marketplace"]): ImportedOffer {
  let title = metaContent(html, "og:title") ?? "";
  const description = metaContent(html, "og:description") ?? "";
  const imageUrl = metaContent(html, "og:image");

  let priceCents: number | undefined;
  let oldPriceCents: number | undefined;

  // JSON-LD (páginas de produto completas)
  const jsonLd = html.match(/"price"\s*:\s*"?([\d.,]+)"?/);
  if (jsonLd) priceCents = brlToCents(jsonLd[1]);
  const metaPrice = metaContent(html, "product:price:amount");
  if (!priceCents && metaPrice) priceCents = brlToCents(metaPrice);

  // Título social do ML termina com "- R$ 78" / "- R$ 1.234,56"
  const titlePrice = title.match(/[-–]\s*R\$\s*([\d.,]+)\s*$/);
  if (titlePrice) {
    if (!priceCents) priceCents = brlToCents(titlePrice[1]);
    title = title.slice(0, titlePrice.index).trim();
  }

  // "de R$ 199,90 por R$ 99,90" na descrição
  const dePor = description.match(/de\s+R\$\s*([\d.,]+)\s+por\s+R\$\s*([\d.,]+)/i);
  if (dePor) {
    oldPriceCents = brlToCents(dePor[1]);
    if (!priceCents) priceCents = brlToCents(dePor[2]);
  }
  if (!priceCents) {
    const anyPrice = description.match(/R\$\s*([\d.,]+)/);
    if (anyPrice) priceCents = brlToCents(anyPrice[1]);
  }

  title = title
    .replace(/\s+/g, " ")
    .replace(/\s*[:|]\s*Amazon\.com\.br.*$/i, "")
    .replace(/^Amazon\.com\.br\s*[:|]\s*/i, "")
    .trim();
  if (!title) throw new Error("Não consegui ler o título dessa página. Confira o link ou preencha na mão.");

  return {
    marketplace,
    title,
    priceCents,
    oldPriceCents: oldPriceCents && priceCents && oldPriceCents > priceCents ? oldPriceCents : undefined,
    imageUrl: imageUrl?.startsWith("https://") ? imageUrl : undefined,
    category: guessCategory(title),
  };
}

export async function importOfferFromUrl(rawUrl: string): Promise<ImportedOffer> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error("Link inválido. Cole o link completo do produto.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Link inválido. Cole o link completo do produto.");
  }
  if (!ALLOWED_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))) {
    throw new Error("Por enquanto puxo oferta de link do Mercado Livre, Shopee, Amazon ou Magalu.");
  }

  const response = await fetch(url.toString(), {
    redirect: "follow",
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      "accept-language": "pt-BR,pt;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`A loja respondeu ${response.status}. Tente de novo ou preencha na mão.`);
  }
  const finalHost = new URL(response.url).hostname;
  const host = `${finalHost} ${url.hostname}`;
  const marketplace = host.includes("shopee") || host.includes("shope.ee")
    ? "shopee"
    : host.includes("amazon") || host.includes("amzn.to") || host.includes("a.co")
      ? "amazon"
      : host.includes("magazinevoce") || host.includes("magazineluiza")
        ? "magalu"
        : "mercado-livre";
  const html = await response.text();
  return parseOfferHtml(html, marketplace);
}
