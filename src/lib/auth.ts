import { cookies } from "next/headers";

export const SESSION_COOKIE = "drop_session";

/** Demo auth: email is free-form; password must match ADMIN_PASSWORD. */
export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "changeme";
}

export async function isAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  return value === "1";
}

export async function requireAuth(): Promise<boolean> {
  return isAuthenticated();
}

export function verifyCredentials(email: string, password: string): boolean {
  if (!email.trim() || !password) return false;
  return password === getAdminPassword();
}
