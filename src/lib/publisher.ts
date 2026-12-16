import { publishToChannel, sendChannelText } from "./adapters/channels";
import {
  duePublications, dueScheduledMessages, getSettings, listOffers,
  markPublication, markScheduledMessage, updateOfferStatus,
} from "./repository";
import type { AutomationSettings } from "./types";

export function insideSendWindow(settings: AutomationSettings, now = new Date()): boolean {
  const local = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(now);
  const { sendWindowStart: start, sendWindowEnd: end } = settings;
  return start <= end ? local >= start && local <= end : local >= start || local <= end;
}

export async function runQueue(now = new Date()) {
  const settings = await getSettings();
  if (!insideSendWindow(settings, now)) {
    return { due: 0, results: [], paused: `fora da janela de envio (${settings.sendWindowStart}–${settings.sendWindowEnd})` };
  }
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

  const messages = await dueScheduledMessages(now);
  for (const message of messages) {
    try {
      await sendChannelText(message.channel, message.text);
      await markScheduledMessage(message.id, "sent");
      results.push({ publicationId: message.id, channel: message.channel, status: "sent" });
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error);
      await markScheduledMessage(message.id, "failed", text);
      results.push({ publicationId: message.id, channel: message.channel, status: "failed", error: text });
    }
  }
  return { due: due.length + messages.length, results };
}
