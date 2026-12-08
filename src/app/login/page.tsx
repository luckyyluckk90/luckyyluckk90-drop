import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth-panel";
import { isAuthenticated, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Giriş",
};

type Props = {
  searchParams: Promise<{ next?: string; reason?: string; tab?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  if (await isAuthenticated()) {
    redirect("/account");
  }

  const { next, reason, tab } = await searchParams;
  const nextPath = safeNextPath(next);
  const initialMode = tab === "register" ? "register" : "login";

  const reasonText =
    reason === "idle"
      ? "10 dakika işlem yapılmadığı için oturumun kapandı. Tekrar giriş yap."
      : reason === "closed"
        ? "Sayfa veya sekme kapandığı için oturumun düştü. Tekrar giriş yap."
        : null;

  return (
    <AuthPanel
      initialMode={initialMode}
      nextPath={nextPath}
      reasonText={reasonText}
    />
  );
}
