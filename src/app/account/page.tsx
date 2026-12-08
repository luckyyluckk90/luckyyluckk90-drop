import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Hesabım",
};

type Props = {
  searchParams: Promise<{ verified?: string; checkout?: string }>;
};

export default async function AccountPage({ searchParams }: Props) {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/account");
  }

  const { verified, checkout } = await searchParams;

  return (
    <section className="auth-panel account-panel" aria-labelledby="account-title">
      <p className="auth-panel__eyebrow">Drop hesabı</p>
      <h1 id="account-title">Hesabım</h1>
      {verified === "1" ? (
        <p className="form-ok">E-posta adresin doğrulandı.</p>
      ) : null}
      {checkout === "1" ? (
        <p className="form-ok">
          Siparişin alındı. Ödeme adımı yakında eklenecek — sepetin hazır.
        </p>
      ) : null}
      <p className="auth-panel__lead">
        Giriş yaptın: <strong>{session.email}</strong>
      </p>
      <div className="account-panel__actions">
        <Link href="/catalogue" className="btn btn--primary">
          Alışverişe devam
        </Link>
        <Link href="/cart" className="btn btn--ghost">
          Sepete git
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="btn btn--ghost">
            Çıkış yap
          </button>
        </form>
      </div>
    </section>
  );
}
