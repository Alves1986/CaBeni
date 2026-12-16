import { importOfferFromUrl } from "./import-offer";
import { listOffers, updateOfferPrice } from "./repository";

export type PriceChange = {
  offerId: string;
  title: string;
  fromCents: number;
  toCents: number;
};

/**
 * Reconferência de preço: relê a página de cada oferta ativa no marketplace
 * e ajusta o CaBeni quando o preço mudou. Oferta que falhar na leitura
 * mantém o preço atual e entra na lista de erros, sem travar as demais.
 */
export async function recheckPrices(): Promise<{
  checked: number;
  changed: PriceChange[];
  errors: { title: string; error: string }[];
}> {
  const offers = (await listOffers()).filter((offer) =>
    ["approved", "scheduled", "published", "radar"].includes(offer.status),
  );
  const changed: PriceChange[] = [];
  const errors: { title: string; error: string }[] = [];

  for (const offer of offers) {
    try {
      const fresh = await importOfferFromUrl(offer.affiliateUrl);
      if (!fresh.priceCents) {
        errors.push({ title: offer.title, error: "Preço não encontrado na página" });
        continue;
      }
      const oldPrice =
        fresh.oldPriceCents && fresh.oldPriceCents > fresh.priceCents
          ? fresh.oldPriceCents
          : offer.oldPriceCents && offer.oldPriceCents > fresh.priceCents
            ? offer.oldPriceCents
            : undefined;
      if (fresh.priceCents !== offer.priceCents || oldPrice !== offer.oldPriceCents) {
        await updateOfferPrice(offer.id, fresh.priceCents, oldPrice);
        if (fresh.priceCents !== offer.priceCents) {
          changed.push({
            offerId: offer.id,
            title: offer.title,
            fromCents: offer.priceCents,
            toCents: fresh.priceCents,
          });
        }
      }
    } catch (error) {
      errors.push({
        title: offer.title,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { checked: offers.length, changed, errors };
}
