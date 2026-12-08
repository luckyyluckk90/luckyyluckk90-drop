"use server";

import { redirect } from "next/navigation";
import {
  clearSession,
  createSession,
  getSession,
  safeNextPath,
  verifyCredentials,
  withAuthFlag,
} from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mail";
import {
  createUser,
  findUserByEmail,
  issueVerifyToken,
  verifyEmailByToken,
} from "@/lib/users";

export type AuthFormState = {
  error?: string;
  ok?: boolean;
  message?: string;
  verifyUrl?: string;
};

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""));

  if (!(await verifyCredentials(email, password))) {
    return { error: "E-posta veya şifre hatalı." };
  }

  const user = await findUserByEmail(email);
  if (!user?.emailVerified) {
    return {
      error:
        "E-posta henüz doğrulanmamış. Gelen kutundaki bağlantıyı kullan veya tekrar gönder.",
    };
  }

  await createSession(email);
  redirect(withAuthFlag(next));
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? "/catalogue"));

  if (password !== passwordConfirm) {
    return { error: "Şifreler eşleşmiyor." };
  }

  const result = await createUser(email, password);
  if (!result.ok) {
    return { error: result.error };
  }

  await sendVerificationEmail(result.email, result.verifyToken);

  redirect(
    `/verify-email/pending?email=${encodeURIComponent(result.email)}&next=${encodeURIComponent(next)}`,
  );
}

export async function resendVerificationAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const result = await issueVerifyToken(email);
  if (!result.ok) {
    return { error: result.error };
  }

  const mail = await sendVerificationEmail(result.email, result.verifyToken);
  return {
    ok: true,
    message: mail.sent
      ? "Yeni doğrulama bağlantısı e-postana gönderildi."
      : "Yeni bağlantı hazırlandı. Aşağıdaki adresi kullan.",
    verifyUrl: mail.sent ? undefined : mail.verifyUrl,
  };
}

export async function confirmEmailAction(
  token: string,
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  return verifyEmailByToken(token);
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}

/** Extends the 10-minute session window while the user is active. */
export async function touchSessionAction(): Promise<{ ok: boolean }> {
  const session = await getSession();
  if (!session) return { ok: false };
  await createSession(session.email);
  return { ok: true };
}

/** Clears session without redirect — used by idle / tab-close client guard. */
export async function endSessionAction(): Promise<{ ok: true }> {
  await clearSession();
  return { ok: true };
}
