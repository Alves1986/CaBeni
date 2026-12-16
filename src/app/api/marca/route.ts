import { NextResponse } from "next/server";
import sharp from "sharp";

/** Marca do canal na foto: etiqueta CaBeni no canto, gerada na hora. */
export async function GET(request: Request) {
  const img = new URL(request.url).searchParams.get("img");
  if (!img) return NextResponse.json({ error: "img obrigatória" }, { status: 400 });
  let url: URL;
  try { url = new URL(img); } catch { return NextResponse.json({ error: "URL inválida" }, { status: 400 }); }
  if (url.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url.hostname)) {
    return NextResponse.json({ error: "URL não permitida" }, { status: 400 });
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) return NextResponse.json({ error: "foto não baixou" }, { status: 502 });
  const input = Buffer.from(await response.arrayBuffer());
  const badge = Buffer.from(
    `<svg width="300" height="64"><rect x="0" y="0" width="300" height="64" rx="32" fill="#17352f" fill-opacity="0.92"/>` +
    `<circle cx="34" cy="32" r="20" fill="#ff6b35"/><text x="34" y="41" font-family="sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle">C</text>` +
    `<text x="66" y="41" font-family="sans-serif" font-size="24" font-weight="bold" fill="#ffffff">CaBeni Achadinhos</text></svg>`,
  );
  const output = await sharp(input)
    .resize({ width: 1080, withoutEnlargement: true })
    .composite([{ input: badge, top: 18, left: 18 }])
    .jpeg({ quality: 86 })
    .toBuffer();
  return new Response(new Uint8Array(output), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" },
  });
}
