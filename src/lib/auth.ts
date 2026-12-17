import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { env } from "./env";

const COOKIE = "cabeni_admin";

function sign(value: string): string {
  return createHmac("sha256", env.authSecret || "dev-only-secret").update(value).digest("hex");
}

export function isDemoAdminAllowed(): boolean {
  return !env.isProduction && !env.adminPassword;
}

export async function isAdmin(): Promise<boolean> {
  if (isDemoAdminAllowed()) return true;
  if (!env.adminPassword || !env.authSecret) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [value, signature] = token.split(".");
  if (!value || !signature) return false;
  const issuedAt = Number(value.split(":")[1]);
  if (!issuedAt || Date.now() - issuedAt > 30 * 24 * 60 * 60 * 1000) return false;
  const expected = sign(value);
  return signature.length === expected.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export async function loginAdmin(user: string, password: string): Promise<boolean> {
  if (!env.adminPassword || !env.authSecret) return false;
  const userOk = user.trim().toLowerCase() === env.adminUser.toLowerCase();
  const passwordOk = password.length === env.adminPassword.length &&
    timingSafeEqual(Buffer.from(password), Buffer.from(env.adminPassword));
  if (!userOk || !passwordOk) return false;
  const value = `admin:${Date.now()}`;
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true, sameSite: "lax", secure: env.isProduction, path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

export function isCronAuthorized(request: Request): boolean {
  if (!env.cronSecret) return !env.isProduction;
  return request.headers.get("authorization") === `Bearer ${env.cronSecret}`;
}

export async function logoutAdmin(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
