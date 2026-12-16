import { env } from "../env";
import { buildCopy } from "../offer-utils";
import { getSettings } from "../repository";
import type { ChannelKind, Offer } from "../types";

export function configuredChannels(): ChannelKind[] {
  const channels: ChannelKind[] = [];
  if (env.waAkgBaseUrl && env.waAkgApiKey && env.waAkgSessionId && env.waAkgGroupId) channels.push("whatsapp");
  if (env.telegramBotToken && env.telegramChannelId) channels.push("telegram");
  return channels;
}

export function shortUrlFor(offer: Offer, channel: ChannelKind): string {
  return `${env.appUrl}/o/${offer.slug}?c=${channel}`;
}

export function brandedImageUrl(offer: Offer, brandOnImage: boolean): string | undefined {
  if (!offer.imageUrl) return undefined;
  if (!brandOnImage) return offer.imageUrl;
  return `${env.appUrl}/api/marca?img=${encodeURIComponent(offer.imageUrl)}`;
}

export async function sendTelegram(offer: Offer): Promise<void> {
  if (!env.telegramBotToken || !env.telegramChannelId) throw new Error("Telegram não configurado");
  const settings = await getSettings();
  const text = buildCopy(offer, shortUrlFor(offer, "telegram"), settings.copyTemplate);
  const photo = brandedImageUrl(offer, settings.brandOnImage);
  const method = photo ? "sendPhoto" : "sendMessage";
  const body = photo
    ? { chat_id: env.telegramChannelId, photo, caption: text }
    : { chat_id: env.telegramChannelId, text, disable_web_page_preview: false };
  const response = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Telegram respondeu ${response.status}: ${await response.text()}`);
}

export async function sendWhatsApp(offer: Offer): Promise<void> {
  if (!env.waAkgBaseUrl || !env.waAkgApiKey || !env.waAkgSessionId || !env.waAkgGroupId) {
    throw new Error("WhatsApp via WA-AKG não configurado");
  }
  const base = env.waAkgBaseUrl.replace(/\/$/, "");
  const jid = encodeURIComponent(env.waAkgGroupId);
  const settings = await getSettings();
  const text = buildCopy(offer, shortUrlFor(offer, "whatsapp"), settings.copyTemplate);
  const headers = { "x-api-key": env.waAkgApiKey };

  // Contrato real do WA-AKG: foto vai por multipart em /media com caption;
  // sem foto (ou se a foto falhar ao baixar), cai para texto em /send.
  if (offer.imageUrl) {
    try {
      const imageResponse = await fetch(brandedImageUrl(offer, settings.brandOnImage) ?? offer.imageUrl);
      if (!imageResponse.ok) throw new Error(`foto respondeu ${imageResponse.status}`);
      const blob = await imageResponse.blob();
      const form = new FormData();
      form.append("file", blob, "oferta.jpg");
      form.append("type", "image");
      form.append("caption", text);
      const response = await fetch(`${base}/api/messages/${env.waAkgSessionId}/${jid}/media`, {
        method: "POST",
        headers,
        body: form,
      });
      if (!response.ok) throw new Error(`WA-AKG respondeu ${response.status}: ${await response.text()}`);
      return;
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("WA-AKG respondeu")) throw error;
      // segue para o envio em texto abaixo
    }
  }

  const response = await fetch(`${base}/api/messages/${env.waAkgSessionId}/${jid}/send`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message: text }),
  });
  if (!response.ok) throw new Error(`WA-AKG respondeu ${response.status}: ${await response.text()}`);
}

export async function publishToChannel(offer: Offer, channel: ChannelKind): Promise<void> {
  return channel === "telegram" ? sendTelegram(offer) : sendWhatsApp(offer);
}

export async function sendChannelText(channel: ChannelKind, text: string): Promise<void> {
  if (channel === "telegram") {
    if (!env.telegramBotToken || !env.telegramChannelId) throw new Error("Telegram não configurado");
    const response = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.telegramChannelId, text }),
    });
    if (!response.ok) throw new Error(`Telegram respondeu ${response.status}: ${await response.text()}`);
    return;
  }
  if (!env.waAkgBaseUrl || !env.waAkgApiKey || !env.waAkgSessionId || !env.waAkgGroupId) {
    throw new Error("WhatsApp via WA-AKG não configurado");
  }
  const base = env.waAkgBaseUrl.replace(/\/$/, "");
  const response = await fetch(
    `${base}/api/messages/${env.waAkgSessionId}/${encodeURIComponent(env.waAkgGroupId)}/send`,
    {
      method: "POST",
      headers: { "x-api-key": env.waAkgApiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    },
  );
  if (!response.ok) throw new Error(`WA-AKG respondeu ${response.status}: ${await response.text()}`);
}
