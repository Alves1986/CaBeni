import { NextResponse } from "next/server";
import { isAdmin, isCronAuthorized } from "@/lib/auth";
import { runQueue } from "@/lib/publisher";

export async function POST(request: Request) {
  if (!(await isAdmin()) && !isCronAuthorized(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  return NextResponse.json(await runQueue());
}

export async function GET(request: Request) { return POST(request); }
