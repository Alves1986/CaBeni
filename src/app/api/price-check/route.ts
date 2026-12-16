import { NextResponse } from "next/server";
import { isAdmin, isCronAuthorized } from "@/lib/auth";
import { recheckPrices } from "@/lib/price-check";

export async function POST(request: Request) {
  if (!(await isAdmin()) && !isCronAuthorized(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  return NextResponse.json(await recheckPrices());
}

export async function GET(request: Request) { return POST(request); }
