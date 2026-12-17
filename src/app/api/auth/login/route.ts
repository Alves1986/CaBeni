import { NextResponse } from "next/server";
import { z } from "zod";
import { loginAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  const parsed = z.object({ user: z.string().min(1), password: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success || !(await loginAdmin(parsed.data.user, parsed.data.password))) {
    return NextResponse.json({ error: "Login ou senha inválidos" }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
