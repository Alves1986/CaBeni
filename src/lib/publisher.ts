import { publishToChannel } from "./adapters/channels";
import { duePublications, listOffers, markPublication, updateOfferStatus } from "./repository";

export async function runQueue(now = new Date()) {
  const due = await duePublications(now);
  const offers = await listOffers();
  const results: Array<{ publicationId: string; channel: string; status: string; error?: string }> = [];

  for (const publication of due) {
    const offer = offers.find((item) => item.id === publication.offerId);
    if (!offer) {
      await markPublication(publication.id, "failed", "Oferta não encontrada");
      results.push({ publicationId: publication.id, channel: publication.channel, status: "failed", error: "Oferta não encontrada" });
      continue;
    }
    if (offer.validUntil && new Date(offer.validUntil) < now) {
      await markPublication(publication.id, "failed", "Oferta vencida antes da publicação");
      await updateOfferStatus(offer.id, "expired");
      results.push({ publicationId: publication.id, channel: publication.channel, status: "failed", error: "Oferta vencida" });
      continue;
    }
    try {
      await publishToChannel(offer, publication.channel);
      await markPublication(publication.id, "sent");
      await updateOfferStatus(offer.id, "published");
      results.push({ publicationId: publication.id, channel: publication.channel, status: "sent" });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await markPublication(publication.id, "failed", message);
      results.push({ publicationId: publication.id, channel: publication.channel, status: "failed", error: message });
    }
  }
  return { due: due.length, results };
}
