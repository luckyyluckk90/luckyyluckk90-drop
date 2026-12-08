import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth";
import { verifyEmailByToken } from "@/lib/users";

export const metadata: Metadata = {
  title: "E-posta doğrulama",
};

type Props = {
  searchParams: Promise<{ token?: string }>;
};

export default async function VerifyEmailPage({ searchParams }: Props) {
  const { token } = await searchParams;

  if (!token?.trim()) {
    return (
      <section className="auth-panel" aria-labelledby="verify-title">
        <p className="auth-panel__eyebrow">Drop hesabı</p>
        <h1 id="verify-title">Doğrulama eksik</h1>
        <p className="auth-panel__lead">
          Bağlantıda token yok. Kayıt e-postandaki adresi kullan.
        </p>
        <p className="auth-switch">
          <Link href="/login">Girişe dön</Link>
        </p>
      </section>
    );
  }

  const result = await verifyEmailByToken(token);
  if (!result.ok) {
    return (
      <section className="auth-panel" aria-labelledby="verify-title">
        <p className="auth-panel__eyebrow">Drop hesabı</p>
        <h1 id="verify-title">Doğrulama başarısız</h1>
        <p className="auth-panel__lead">{result.error}</p>
        <p className="auth-switch">
          <Link href="/verify-email/pending">Yeni bağlantı iste</Link>
          {" · "}
          <Link href="/login">Giriş</Link>
        </p>
      </section>
    );
  }

  await createSession(result.email);
  redirect("/account?verified=1&auth=1");
}
