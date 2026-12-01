import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { isAuthenticated } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Log in",
};

export default async function LoginPage() {
  if (await isAuthenticated()) {
    redirect("/account");
  }

  return (
    <section className="auth-panel" aria-labelledby="login-title">
      <h1 id="login-title">Log in</h1>
      <p className="auth-panel__lead">
        Demo auth for the foundation. Supabase (or similar) can replace this
        later.
      </p>
      <LoginForm />
      <p className="auth-hint">
        Use any email. Password is <code>ADMIN_PASSWORD</code> from your env
        (default <code>changeme</code>).
      </p>
    </section>
  );
}
