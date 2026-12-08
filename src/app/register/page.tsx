import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Kayıt ol",
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function RegisterPage({ searchParams }: Props) {
  if (await isAuthenticated()) {
    redirect("/account");
  }

  const { next } = await searchParams;
  const nextPath = safeNextPath(next ?? "/catalogue");
  redirect(`/login?tab=register&next=${encodeURIComponent(nextPath)}`);
}
