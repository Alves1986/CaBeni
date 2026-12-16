import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { recordEntryClick } from "@/lib/repository";

/** Link inteligente de entrada: um endereço só para bios e stories. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const source = params.get("origem") ?? params.get("utm_source") ?? "direto";
  const preferTelegram = params.get("canal") === "telegram";
  const destination = preferTelegram
    ? env.telegramChannelUrl || env.whatsappGroupUrl
    : env.whatsappGroupUrl || env.telegramChannelUrl;
  if (!destination) return NextResponse.redirect(new URL("/", request.url), 302);
  await recordEntryClick(source, preferTelegram ? "telegram" : "whatsapp").catch(() => undefined);
  return NextResponse.redirect(destination, 302);
}
