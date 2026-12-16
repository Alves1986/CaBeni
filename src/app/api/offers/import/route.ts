import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { importOfferFromUrl } from "@/lib/import-offer";

const schema = z.object({ url: z.string().url() });

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Cole um link válido do produto." }, { status: 400 });
  }
  try {
    const offer = await importOfferFromUrl(parsed.data.url);
    return NextResponse.json({ offer });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não consegui puxar essa oferta." },
      { status: 422 },
    );
  }
}
