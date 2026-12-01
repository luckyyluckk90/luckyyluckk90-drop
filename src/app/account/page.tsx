import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { isAuthenticated } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account",
};

export default async function AccountPage() {
  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  return (
    <section className="account" aria-labelledby="account-title">
      <h1 id="account-title">Account</h1>
      <p>
        Signed in with the demo cookie session. Orders, addresses, and profile
        will live here later.
      </p>
      <form action={logoutAction}>
        <button type="submit">Log out</button>
      </form>
    </section>
  );
}
