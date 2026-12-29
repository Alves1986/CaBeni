"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { OfferCard, whatsappShareUrl } from "@/components/OfferCard";
import { discountPercent } from "@/lib/offer-utils";
import type { Offer } from "@/lib/types";

type SortKey = "score" | "recent" | "sales" | "discount" | "priceAsc" | "priceDesc" | "commission" | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  score: "Melhor nota",
  recent: "Mais recentes",
  sales: "Mais vendidos",
  discount: "Maior desconto",
  priceAsc: "Menor preço",
  priceDesc: "Maior preço",
  commission: "Maior comissão",
  rating: "Melhor avaliação",
};

function sortValue(offer: Offer, key: SortKey): number {
  switch (key) {
    case "score": return offer.score;
    case "sales": return offer.salesCount ?? 0;
    case "discount": return discountPercent(offer);
    case "priceAsc": return -offer.priceCents;
    case "priceDesc": return offer.priceCents;
    case "commission": return offer.commissionRate ? (offer.priceCents * offer.commissionRate) / 100 : 0;
    case "rating": return offer.rating ?? 0;
    default: return new Date(offer.createdAt).getTime();
  }
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Algo deu errado");
  return data;
}

function CardActions({ offer }: { offer: Offer }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function act(action: string) {
    setBusy(action);
    setMessage("");
    try {
      const data = await postJson(`/api/offers/${offer.id}`, { action });
      const names = ((data.channels ?? []) as string[]).map((c) => (c === "whatsapp" ? "WhatsApp" : "Telegram"));
      setMessage(action === "schedule" ? `Agendada para ${names.join(" e ")}.` : "Feito.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy("");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(offer.affiliateUrl);
      setMessage("Link de afiliado copiado.");
    } catch {
      setMessage(offer.affiliateUrl);
    }
  }

  return (
    <div>
      <div className="card-actions">
        <button className="button ghost" disabled={Boolean(busy)} onClick={copyLink}>Link</button>
        <button className="button" disabled={Boolean(busy)} onClick={() => act("schedule")}>
          {busy === "schedule" ? "Agendando..." : "Agendar"}
        </button>
      </div>
      <div className="card-actions" style={{ marginTop: 8 }}>
        <a className="button small whatsapp-share" href={whatsappShareUrl(offer)} target="_blank" rel="noreferrer">
          💬 Compartilhar no WhatsApp
        </a>
      </div>
      <div className="card-actions" style={{ marginTop: 8 }}>
        <button className="button small ghost" disabled={Boolean(busy)} onClick={() => act("approve")}>Aprovar</button>
        <button className="button small ghost" disabled={Boolean(busy)} onClick={() => act("reject")}>Descartar</button>
      </div>
      {message ? <p className="muted" style={{ fontSize: 13 }}>{message}</p> : null}
    </div>
  );
}

export function RadarBoard({ offers }: { offers: Offer[] }) {
  const [marketplace, setMarketplace] = useState("todos");
  const [category, setCategory] = useState("todas");
  const [query, setQuery] = useState("");
  const [minDiscount, setMinDiscount] = useState(0);
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyCoupon, setOnlyCoupon] = useState(false);
  const [sort1, setSort1] = useState<SortKey>("score");
  const [sort2, setSort2] = useState<SortKey | "">("");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const offer of offers) counts.set(offer.category, (counts.get(offer.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [offers]);

  const visible = useMemo(() => {
    const maxCents = maxPrice ? Math.round(Number(maxPrice.replace(",", ".")) * 100) : undefined;
    const filtered = offers.filter((offer) => {
      if (marketplace !== "todos" && offer.marketplace !== marketplace) return false;
      if (category !== "todas" && offer.category !== category) return false;
      if (query && !offer.title.toLowerCase().includes(query.toLowerCase())) return false;
      if (discountPercent(offer) < minDiscount) return false;
      if (maxCents && offer.priceCents > maxCents) return false;
      if (onlyCoupon && !offer.couponCode) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      const first = sortValue(b, sort1) - sortValue(a, sort1);
      if (first !== 0 || !sort2) return first;
      return sortValue(b, sort2) - sortValue(a, sort2);
    });
  }, [offers, marketplace, category, query, minDiscount, maxPrice, onlyCoupon, sort1, sort2]);

  return (
    <div>
      <div className="radar-tabs">
        {[
          ["todos", "Todos"],
          ["shopee", "Shopee"],
          ["mercado-livre", "Mercado Livre"],
          ["amazon", "Amazon"],
          ["magalu", "Magalu"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={`radar-tab${marketplace === value ? " active" : ""}`}
            onClick={() => setMarketplace(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card radar-filters">
        <input
          placeholder="Buscar por palavra-chave..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="radar-categories">
          <button className={`radar-tab${category === "todas" ? " active" : ""}`} onClick={() => setCategory("todas")}>
            Todas ({offers.length})
          </button>
          {categories.map(([name, count]) => (
            <button
              key={name}
              className={`radar-tab${category === name ? " active" : ""}`}
              onClick={() => setCategory(name)}
            >
              {name} ({count})
            </button>
          ))}
        </div>
        <div className="form-grid">
          <label className="field"><span>Desconto mínimo: {minDiscount}%</span>
            <input type="range" min={0} max={80} step={5} value={minDiscount}
              onChange={(event) => setMinDiscount(Number(event.target.value))} />
          </label>
          <label className="field"><span>Preço máximo (R$)</span>
            <input inputMode="decimal" placeholder="Sem limite" value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)} />
          </label>
        </div>
        <label className="radar-check">
          <input type="checkbox" checked={onlyCoupon} onChange={(event) => setOnlyCoupon(event.target.checked)} />
          Somente com cupom
        </label>
      </div>

      <div className="radar-sort">
        <h2 style={{ margin: 0 }}>Ofertas disponíveis ({visible.length})</h2>
        <div className="radar-sort-controls">
          <select value={sort1} onChange={(event) => setSort1(event.target.value as SortKey)}>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {sort2 ? (
            <>
              <select value={sort2} onChange={(event) => setSort2(event.target.value as SortKey)}>
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <button className="button small ghost" onClick={() => setSort2("")}>×</button>
            </>
          ) : (
            <button className="button small ghost" title="Adicionar segundo critério" onClick={() => setSort2("sales")}>+</button>
          )}
        </div>
      </div>

      <div className="grid">
        {visible.map((offer) => (
          <div key={offer.id}>
            <OfferCard offer={offer} admin />
            <CardActions offer={offer} />
          </div>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="notice">Nenhuma oferta com esses filtros. Afrouxa o desconto ou limpa a busca.</div>
      ) : null}
    </div>
  );
}
