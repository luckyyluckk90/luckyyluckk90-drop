import { cookies } from "next/headers";
import { SESSION_MAX_AGE_SEC } from "@/lib/auth-constants";
import { findUserByEmail, verifyUserPassword } from "@/lib/users";

export const SESSION_COOKIE = "drop_session";
export { SESSION_MAX_AGE_SEC };

export type SessionUser = {
  email: string;
};

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value?.trim();
  if (!value) return null;
  if (!value.includes("@")) return null;
  const email = value.toLowerCase();
  const user = await findUserByEmail(email);
  if (!user?.emailVerified) return null;
  return { email };
}

export async function isAuthenticated(): Promise<boolean> {
  return (await getSession()) !== null;
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export async function createSession(email: string): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, email.trim().toLowerCase(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  if (!email.trim() || !password) return false;
  return verifyUserPassword(email, password);
}

/** Safe internal redirect path (same-origin relative only). */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw) return "/account";
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

/** Append auth=1 so the client can mark this tab as a fresh login. */
export function withAuthFlag(path: string): string {
  const safe = safeNextPath(path);
  const join = safe.includes("?") ? "&" : "?";
  return `${safe}${join}auth=1`;
}
