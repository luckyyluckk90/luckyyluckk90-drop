import type { Metadata } from "next";
import Link from "next/link";
import { ResendVerificationForm } from "@/components/resend-verification-form";
import { buildVerifyUrl } from "@/lib/mail";
import { findUserByEmail } from "@/lib/users";

export const metadata: Metadata = {
  title: "E-postanı doğrula",
};

type Props = {
  searchParams: Promise<{ email?: string; next?: string }>;
};

export default async function VerifyEmailPendingPage({ searchParams }: Props) {
  const { email: rawEmail } = await searchParams;
  const email = (rawEmail ?? "").trim().toLowerCase();
  const user = email ? await findUserByEmail(email) : undefined;

  const showDevLink =
    process.env.NODE_ENV !== "production" ||
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS;

  const verifyUrl =
    showDevLink && user?.verifyToken && !user.emailVerified
      ? buildVerifyUrl(user.verifyToken)
      : null;

  return (
    <section className="auth-panel" aria-labelledby="pending-title">
      <p className="auth-panel__eyebrow">Drop hesabı</p>
      <h1 id="pending-title">E-postanı doğrula</h1>
      <p className="auth-panel__lead">
        {email ? (
          <>
            <strong>{email}</strong> için doğrulama bağlantısı hazır. Bağlantıya
            tıklamadan giriş ve satın alma yapılamaz.
          </>
        ) : (
          <>
            Kayıt sonrası e-postandaki bağlantıyla hesabını doğrula. Mail
            gelmediyse aşağıdan tekrar iste.
          </>
        )}
      </p>

      {verifyUrl ? (
        <div className="verify-dev-link">
          <p>Doğrulama bağlantısı:</p>
          <Link href={verifyUrl}>{verifyUrl}</Link>
        </div>
      ) : null}

      <ResendVerificationForm email={email} askEmail={!email} />

      <p className="auth-switch">
        Doğruladıktan sonra <Link href="/login">giriş yap</Link>
      </p>
    </section>
  );
}
