"use client";

import { useEffect, useMemo, useState } from "react";
import { OfferCard } from "@/components/OfferCard";
import { discountPercent } from "@/lib/offer-utils";
import { MARKETPLACE_LABELS, type Marketplace, type Offer } from "@/lib/types";

type SortKey = "score" | "sales" | "discount" | "priceAsc" | "priceDesc" | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  score: "Melhores achados",
  sales: "Mais vendidos",
  discount: "Maior desconto",
  priceAsc: "Menor preço",
  priceDesc: "Maior preço",
  rating: "Melhor avaliação",
};

function sortValue(offer: Offer, key: SortKey): number {
  switch (key) {
    case "sales": return offer.salesCount ?? 0;
    case "discount": return discountPercent(offer);
    case "priceAsc": return -offer.priceCents;
    case "priceDesc": return offer.priceCents;
    case "rating": return offer.rating ?? 0;
    default: return offer.score;
  }
}

export function StoreBoard({
  offers,
  initialCategory = "todas",
  initialPlatform = "todas",
  initialQuery = "",
  initialSort = "score",
}: {
  offers: Offer[];
  initialCategory?: string;
  initialPlatform?: string;
  initialQuery?: string;
  initialSort?: SortKey;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [platform, setPlatform] = useState(initialPlatform);
  const [query, setQuery] = useState(initialQuery);
  const [minDiscount, setMinDiscount] = useState(0);
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortKey>(initialSort);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "todas") params.set("categoria", category);
    if (platform !== "todas") params.set("plataforma", platform);
    if (query) params.set("q", query);
    if (sort !== "score") params.set("ordenar", sort);
    const suffix = params.toString();
    window.history.replaceState(null, "", suffix ? `/loja?${suffix}` : "/loja");
  }, [category, platform, query, sort]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const offer of offers) counts.set(offer.category, (counts.get(offer.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [offers]);

  const platforms = useMemo(() => {
    const counts = new Map<Marketplace, number>();
    for (const offer of offers) counts.set(offer.marketplace, (counts.get(offer.marketplace) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [offers]);

  const visible = useMemo(() => {
    const maxCents = maxPrice ? Math.round(Number(maxPrice.replace(",", ".")) * 100) : undefined;
    return offers
      .filter((offer) => {
        if (category !== "todas" && offer.category !== category) return false;
        if (platform !== "todas" && offer.marketplace !== platform) return false;
        if (query && !offer.title.toLowerCase().includes(query.toLowerCase())) return false;
        if (discountPercent(offer) < minDiscount) return false;
        if (maxCents && offer.priceCents > maxCents) return false;
        return true;
      })
      .sort((a, b) => sortValue(b, sort) - sortValue(a, sort));
  }, [offers, category, platform, query, minDiscount, maxPrice, sort]);

  return (
    <div>
      <div className="card radar-filters">
        <input
          placeholder="Buscar produto..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="filter-label">Plataforma</div>
        <div className="radar-categories">
          <button className={`radar-tab${platform === "todas" ? " active" : ""}`} onClick={() => setPlatform("todas")}>
            Todas ({offers.length})
          </button>
          {platforms.map(([name, count]) => (
            <button
              key={name}
              className={`radar-tab${platform === name ? " active" : ""}`}
              onClick={() => setPlatform(name)}
            >
              {MARKETPLACE_LABELS[name]} ({count})
            </button>
          ))}
        </div>
        <div className="filter-label">Categoria</div>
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
      </div>

      <div className="radar-sort">
        <h2 style={{ margin: 0 }}>{visible.length} {visible.length === 1 ? "achado" : "achados"}</h2>
        <div className="radar-sort-controls">
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid">
        {visible.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="notice">Nenhum achado com esses filtros. Afrouxa o desconto ou limpa a busca.</div>
      ) : null}
    </div>
  );
}
