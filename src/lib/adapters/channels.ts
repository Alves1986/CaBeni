import { env } from "../env";
import { buildCopy } from "../offer-utils";
import type { ChannelKind, Offer } from "../types";

export function shortUrlFor(offer: Offer, channel: ChannelKind): string {
  return `${env.appUrl}/o/${offer.slug}?c=${channel}`;
}

export async function sendTelegram(offer: Offer): Promise<void> {
  if (!env.telegramBotToken || !env.telegramChannelId) throw new Error("Telegram não configurado");
  const text = buildCopy(offer, shortUrlFor(offer, "telegram"));
  const method = offer.imageUrl ? "sendPhoto" : "sendMessage";
  const body = offer.imageUrl
    ? { chat_id: env.telegramChannelId, photo: offer.imageUrl, caption: text }
    : { chat_id: env.telegramChannelId, text, disable_web_page_preview: false };
  const response = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Telegram respondeu ${response.status}: ${await response.text()}`);
}

export async function sendWhatsApp(offer: Offer): Promise<void> {
  if (!env.waAkgBaseUrl || !env.waAkgSessionId || !env.waAkgGroupId) {
    throw new Error("WhatsApp via WA-AKG não configurado");
  }
  const response = await fetch(`${env.waAkgBaseUrl}${env.waAkgSendPath}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(env.waAkgApiKey ? { Authorization: `Bearer ${env.waAkgApiKey}` } : {}),
    },
    body: JSON.stringify({
      sessionId: env.waAkgSessionId,
      to: env.waAkgGroupId,
      text: buildCopy(offer, shortUrlFor(offer, "whatsapp")),
      imageUrl: offer.imageUrl,
    }),
  });
  if (!response.ok) throw new Error(`WA-AKG respondeu ${response.status}: ${await response.text()}`);
}

export async function publishToChannel(offer: Offer, channel: ChannelKind): Promise<void> {
  return channel === "telegram" ? sendTelegram(offer) : sendWhatsApp(offer);
}
